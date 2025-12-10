// 1. استيراد المكتبات (جلب الأدوات المطلوبة)
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 2. إعداد تطبيق Express (تجهيز المطبخ)
const app = express();
const PORT = 3000;

// 3. إعداد الاتصال بقاعدة البيانات
const dbPath = path.join(__dirname, 'data', 'database.sqlite');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
    if (err) {
        console.error('Database connection error:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        setupDatabase(db);
    }
});

// 4. دالة لإنشاء الجداول (4. Database)
function setupDatabase(db) {

    // استخدام db.serialize لضمان ترتيب تنفيذ أوامر SQL
    db.serialize(() => {
        // تفعيل دعم المفاتيح الخارجية
        db.run("PRAGMA foreign_keys = ON;");

        // 1. إنشاء جدول المستخدمين
        db.run(`CREATE TABLE IF NOT EXISTS Users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL 
        )`);

        // 2. إنشاء جدول الرحلات (تم تصحيح الأقواس والفاصلة)
        db.run(`CREATE TABLE IF NOT EXISTS Flights (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            airline TEXT NOT NULL,
            destination TEXT NOT NULL,
            price REAL NOT NULL, 
            departure_time TEXT,  
            departure_date TEXT
        )`);

        // 3. إنشاء جدول الفنادق
        db.run(`CREATE TABLE IF NOT EXISTS Hotels (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            location TEXT NOT NULL,
            price_per_night REAL NOT NULL
        )`);

        // 4. إنشاء جدول الحجوزات
        db.run(`CREATE TABLE IF NOT EXISTS Bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            flight_id INTEGER NOT NULL,
            username TEXT NOT NULL,
            booking_date TEXT NOT NULL,
            FOREIGN KEY (flight_id) REFERENCES Flights(id)
        )`);

        console.log('Database tables are checked/created.');

        // 5. تعبئة البيانات الوهمية
        db.run(`INSERT OR IGNORE INTO Flights (id, airline, destination, price, departure_time, departure_date) VALUES 
            (1, 'AirCairo', 'Dubai', 5000, '08:00', '2025-12-15'),
            (2, 'EgyptAir', 'Paris', 8500, '14:30', '2025-12-20'),
            (3, 'NileWings', 'London', 7200, '22:15', '2025-12-25')`);

        db.run(`INSERT OR IGNORE INTO Hotels (id, name, location, price_per_night) VALUES 
            (1, 'Star City Hotel', 'Dubai', 1200),
            (2, 'Eiffel View', 'Paris', 2500),
            (3, 'Big Ben Stay', 'London', 1800)`);
    });
}

// 5. إعداد الوسطاء (Middleware) (للتعامل مع الطلبات)
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));


// 6. مسارات الـ API (CRUD: قراءة البيانات)

// API لجلب كل الرحلات (GET Request)
app.get('/api/flights', (req, res) => {
    db.all('SELECT * FROM Flights', [], (err, rows) => {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});

// API لجلب تفاصيل رحلة واحدة بناءً على الـ ID
app.get('/api/flights/:id', (req, res) => {
    const flightId = req.params.id;
    db.get('SELECT * FROM Flights WHERE id = ?', [flightId], (err, row) => {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }

        if (row) {
            res.json({
                "message": "success",
                "data": row
            });
        } else {
            res.status(404).json({ "error": "Flight not found" });
        }
    });
});


// API لجلب كل الفنادق (GET Request)
app.get('/api/hotels', (req, res) => {
    db.all('SELECT * FROM Hotels', [], (err, rows) => {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});

// 7. مسارات الـ API للتوثيق (Authentication)

// API لتسجيل حساب جديد (POST Request)
app.post('/api/auth/signup', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        res.status(400).json({ "error": "Username and password are required" });
        return;
    }

    const sql = 'INSERT INTO Users (username, password) VALUES (?, ?)';
    db.run(sql, [username, password], function (err) {
        if (err) {
            res.status(400).json({ "error": "Username already exists or is invalid." });
            return;
        }
        res.json({
            "message": "Signup successful",
            "userId": this.lastID
        });
    });
});

// مسار تسجيل الدخول 
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        res.status(400).json({ "error": "Username and password are required" });
        return;
    }

    db.get('SELECT * FROM Users WHERE username = ? AND password = ?', [username, password], (err, row) => {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }

        if (row) {
            res.json({
                "message": "Login successful",
                "user": { id: row.id, username: row.username }
            });
        } else {
            res.status(401).json({ "error": "Invalid username or password" });
        }
    });
});

// 8. مسار حجز الرحلات (POST Request) - 🚨 المسار المفقود!
app.post('/api/book-flight', (req, res) => {
    const { flight_id, username } = req.body; 

    if (!flight_id || !username) {
        return res.status(400).json({ success: false, message: 'Missing flight_id or username' });
    }

    const sql = `INSERT INTO Bookings (flight_id, username, booking_date) VALUES (?, ?, DATE('now'))`;
    
    db.run(sql, [flight_id, username], function(err) {
        if (err) {
            console.error("Database INSERT error:", err.message);
            // 💡 قد يكون الخطأ هو عدم وجود flight_id أو عدم وجود المستخدم، نعيد خطأ خادم عام.
            return res.status(500).json({ success: false, message: 'Database error during booking. (Check flight ID or User)' });
        }
        
        res.json({ success: true, booking_id: this.lastID, message: 'Booking confirmed successfully' });
    });
});

// مسار API لجلب جميع حجوزات مستخدم معين بتفاصيل الرحلة كاملة
app.get('/api/bookings/:username', (req, res) => {
    const username = req.params.username; 
    // استخدام JOIN لربط الحجوزات بتفاصيل الرحلات، وتصحيح ORDER BY
    const sql = `
        SELECT 
            B.id AS booking_id, 
            B.booking_date, 
            F.id AS flight_id, 
            F.airline, 
            F.destination, 
            F.price,
            F.departure_time,
            F.departure_date
        FROM Bookings B
        JOIN Flights F ON B.flight_id = F.id
        WHERE B.username = ?
        ORDER BY B.id DESC 
    `;
    db.all(sql, [username], (err, rows) => {
        if (err) {
            console.error(err.message);
            return res.status(500).json({ "error": "Failed to retrieve bookings." });
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});


// مسار API لحذف (إلغاء) حجز معين
app.delete('/api/bookings/:id', (req, res) => {
    const bookingId = req.params.id;
    const sql = `DELETE FROM Bookings WHERE id = ?`;

    // 💡 التعديل هنا: يجب تمرير المتغير كعنصر داخل مصفوفة
    db.run(sql, [bookingId], function (err) { 
        if (err) {
            console.error(err.message);
            // 🚨 زيادة مستوى التتبع للأخطاء
            return res.status(500).json({ "error": "Failed to cancel booking (Server Error)." }); 
        }
        if (this.changes === 0) {
            // 🚨 هذا هو سبب رسالة "Booking not found" التي ظهرت لك
            return res.status(404).json({ "error": "Booking not found." }); 
        }
        res.json({
            "message": "Booking successfully cancelled",
            "changes": this.changes
        });
    });
});

// 9. تشغيل الخادم
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
    console.log('Serving files from: ' + path.join(__dirname, 'public'));
});