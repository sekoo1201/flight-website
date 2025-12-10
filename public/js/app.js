// عنوان الـ Backend (الخادم)
const BASE_URL = 'http://localhost:3000';

// ===================================
// 1. وظائف المساعدة والواجهة (UI/Helpers)
// ===================================

/** دالة مساعدة لتحديث رسائل الحالة (لصفحة الحجز، التسجيل، الدخول) */
function displayMessage(element, text, type) {
    element.textContent = text;
    // 🌟 UI/UX: استخدام فئة alert جديدة لـ Bootstrap 5
    element.className = `mt-3 alert alert-${type} text-center fw-medium rounded-3`;
    element.classList.remove('d-none');
}

/** دالة موحدة لعرض رسائل المصادقة (لصفحة الدخول/التسجيل) */
function displayAuthMessage(message, type = 'danger') {
    const msgElement = document.getElementById('auth-message');
    if (!msgElement) return;

    msgElement.textContent = message;
    msgElement.classList.remove('d-none', 'alert-success', 'alert-danger');
    msgElement.classList.add(`alert-${type}`);

    // إخفاء الرسالة بعد 5 ثواني
    setTimeout(() => {
        msgElement.classList.add('d-none');
    }, 5000);
}

/** دالة لجلب قيمة مُعامل (Parameter) من عنوان URL */
function getQueryParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

/** دالة لجلب البيانات من الـ API */
async function fetchData(endpoint) {
    try {
        const response = await fetch(`${BASE_URL}${endpoint}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data.data;
    } catch (error) {
        console.error("Fetch Error:", error);
        // ❌ UX: عرض رسالة خطأ عامة في الواجهة إذا كنا في الصفحة الرئيسية
        const errorMsg = document.getElementById('api-error-message');
        if (errorMsg) errorMsg.classList.remove('d-none');
        return [];
    }
}


// ==========================================
// 🌟 UI/UX: دوال عرض نتائج الرحلات والفنادق
// ==========================================

function displayFlights(flights) {
    const flightsList = document.getElementById('flights-list') || document.getElementById('flights-container');
    if (!flightsList) return;

    const resultsContainer = document.getElementById('flights-results');
    if (resultsContainer) resultsContainer.classList.remove('d-none');
    const noResultsMsg = document.getElementById('no-flights-message');
    if (noResultsMsg) noResultsMsg.classList.add('d-none');

    flightsList.innerHTML = '';

    if (flights.length === 0) {
        if (noResultsMsg) noResultsMsg.classList.remove('d-none');
        return;
    }

    flights.forEach(flight => {
        const flightElement = document.createElement('div');
        flightElement.className = 'col';

        flightElement.innerHTML = `
            <div class="card h-100 p-3">
                <div class="card-body flight-card-body">
                    <div class="flight-details">
                        <h5 class="card-title fw-bold text-primary">${flight.airline}</h5>
                        
                        <div class="flight-info-group">
                            <i class="fas fa-arrow-circle-right me-2"></i> 
                            الوجهة: <span class="fw-medium">${flight.destination}</span>
                        </div>
                        
                        <div class="flight-info-group">
                            <i class="fas fa-calendar-alt me-2"></i> 
                            المغادرة: ${flight.departure_date || 'غير محدد'}
                            <span class="mx-3 text-muted">|</span>
                            <i class="fas fa-clock me-2"></i> 
                            الوقت: ${flight.departure_time || 'غير محدد'}
                        </div>
                    </div>

                    <div class="flight-price-box">
                        <div class="display-6">${flight.price.toLocaleString()} ج.م</div>
                        <p class="text-muted small">شاملة الضرائب</p>
                        <a href="flight_detail.html?id=${flight.id}" class="btn btn-primary btn-sm mt-2 fw-medium">
                            <i class="fas fa-bookmark me-1"></i> احجز الآن
                        </a>
                    </div>
                </div>
            </div>
        `;
        flightsList.appendChild(flightElement);
    });
}

function displayHotels(hotels) {
    const hotelsList = document.getElementById('hotels-list') || document.getElementById('hotels-container');
    if (!hotelsList) return;

    const resultsContainer = document.getElementById('hotels-results');
    if (resultsContainer) resultsContainer.classList.remove('d-none');
    const noResultsMsg = document.getElementById('no-hotels-message');
    if (noResultsMsg) noResultsMsg.classList.add('d-none');

    hotelsList.innerHTML = '';

    if (hotels.length === 0) {
        if (noResultsMsg) noResultsMsg.classList.remove('d-none');
        return;
    }

    hotels.forEach(hotel => {
        const hotelElement = document.createElement('div');
        hotelElement.className = 'col';

        hotelElement.innerHTML = `
            <div class="card h-100">
                <div class="card-body hotel-card-body">
                    <h5 class="card-title fw-bold text-primary">${hotel.name}</h5>
                    <p class="hotel-location mb-3">
                        <i class="fas fa-map-marker-alt me-1"></i> ${hotel.location}
                    </p>
                    
                    <div class="d-flex justify-content-between align-items-center mt-4">
                        <div>
                            <span class="text-muted small d-block">السعر لليلة الواحدة:</span>
                            <span class="hotel-price">${hotel.price_per_night.toLocaleString()} ج.م</span>
                        </div>
                        <button class="btn btn-success fw-medium" disabled>
                            <i class="fas fa-concierge-bell me-1"></i> اختر
                        </button>
                    </div>
                </div>
            </div>
        `;
        hotelsList.appendChild(hotelElement);
    });
}


// ===================================
// 3. وظائف البحث (Search Logic)
// ===================================

async function searchFlights(e) {
    e.preventDefault();
    const destination = document.getElementById('flight-destination').value;

    const loadingSpinner = document.getElementById('loading-spinner');
    if (loadingSpinner) loadingSpinner.classList.remove('d-none');

    // ...
    try {
        // 💡 يمكنك تمرير الوجهة كـ query parameter لتحسين البحث في المستقبل
        const response = await fetch(`${BASE_URL}/api/flights`);
        // ...
        const result = await response.json();

        if (loadingSpinner) loadingSpinner.classList.add('d-none');

        if (response.ok && result.data) {
            const filteredFlights = result.data.filter(flight =>
                flight.destination.toLowerCase().includes(destination.toLowerCase())
            );
            displayFlights(filteredFlights);
        } else {
            document.getElementById('api-error-message').classList.remove('d-none');
        }
    } catch (error) {
        if (loadingSpinner) loadingSpinner.classList.add('d-none');
        document.getElementById('api-error-message').classList.remove('d-none');
        console.error('Fetch Flights Error:', error);
    }
}

async function searchHotels(e) {
    e.preventDefault();
    const location = document.getElementById('hotel-location').value;

    const loadingSpinner = document.getElementById('loading-spinner');
    if (loadingSpinner) loadingSpinner.classList.remove('d-none');

    try {
        const response = await fetch(`${BASE_URL}/api/hotels`);
        const result = await response.json();

        if (loadingSpinner) loadingSpinner.classList.add('d-none');

        if (response.ok && result.data) {
            const filteredHotels = result.data.filter(hotel =>
                hotel.location.toLowerCase().includes(location.toLowerCase())
            );

            displayHotels(filteredHotels);
        } else {
            document.getElementById('api-error-message').classList.remove('d-none');
        }
    } catch (error) {
        if (loadingSpinner) loadingSpinner.classList.add('d-none');
        document.getElementById('api-error-message').classList.remove('d-none');
        console.error('Fetch Hotels Error:', error);
    }
}

// ===================================
// 4. وظائف المصادقة (Authentication)
// ===================================

/** 💡 وظيفة التعامل مع تسجيل الدخول */
async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const result = await response.json();

        if (response.ok) {
            // ✅ UX: تخزين اسم المستخدم والتوجيه
            localStorage.setItem('currentUsername', result.user.username);

            displayAuthMessage("✅ تم تسجيل الدخول بنجاح! جاري التوجيه...", 'success');

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 500);

        } else {
            displayAuthMessage(`❌ ${result.error || 'اسم المستخدم أو كلمة المرور غير صحيحين.'}`, 'danger');
        }
    } catch (error) {
        displayAuthMessage("🚨 خطأ في الاتصال بالخادم. يرجى المحاولة لاحقاً.", 'danger');
    }
}

/** 💡 وظيفة التعامل مع تسجيل حساب جديد */
async function handleSignup(e) {
    e.preventDefault();

    const username = document.getElementById('signup-username').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;

    if (password !== confirmPassword) {
        displayAuthMessage("كلمتا المرور غير متطابقتين. يرجى التحقق.", 'danger');
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}/api/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const result = await response.json();

        if (response.ok) {
            displayAuthMessage("✅ تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.", 'success');

            // تحويل المستخدم إلى خانة تسجيل الدخول (إذا كانت Bootstrap متاحة)
            if (typeof bootstrap !== 'undefined' && document.getElementById('login-tab')) {
                const loginTab = new bootstrap.Tab(document.getElementById('login-tab'));
                loginTab.show();
            } else {
                // إذا لم يكن Bootstrap متاحاً، أعد توجيهه لصفحة الدخول
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
            }

        } else {
            displayAuthMessage(`❌ فشل إنشاء الحساب: ${result.error || 'اسم المستخدم قد يكون موجوداً بالفعل.'}`, 'danger');
        }
    } catch (error) {
        displayAuthMessage("🚨 خطأ في الاتصال بالخادم. يرجى المحاولة لاحقاً.", 'danger');
    }
}

/** 💡 وظيفة التحقق من حالة المستخدم وتحديث شريط التنقل */
function checkUserStatus() {
    const username = localStorage.getItem('currentUsername');
    const welcomeText = document.getElementById('welcome-user');
    const loginBtn = document.getElementById('nav-login-btn');
    const logoutBtn = document.getElementById('nav-logout-btn');

    if (username) {
        if (welcomeText) {
            welcomeText.textContent = `مرحباً، ${username}!`;
            welcomeText.classList.remove('d-none');
        }
        if (loginBtn) loginBtn.classList.add('d-none');
        if (logoutBtn) logoutBtn.classList.remove('d-none');
    } else {
        if (welcomeText) welcomeText.classList.add('d-none');
        if (loginBtn) loginBtn.classList.remove('d-none');
        if (logoutBtn) logoutBtn.classList.add('d-none');
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            // ✅ تصحيح: يجب حذف المفتاح الصحيح 'currentUsername'
            localStorage.removeItem('currentUsername'); 
            alert('تم تسجيل الخروج بنجاح!');
            window.location.reload();
        });
    }
}


// ===================================
// 5. وظائف الحجز والحجوزات الشخصية
// ===================================

/** 💡 وظيفة جلب وعرض تفاصيل الرحلة (مكتملة لتحديث جميع حقول HTML) */
async function loadFlightDetails() {
    const flightId = getQueryParameter('id');

    if (!flightId) {
        console.error("Flight ID not found in URL.");
        return;
    }

    const bookingFlightIdInput = document.getElementById('booking-flight-id');
    if (bookingFlightIdInput) bookingFlightIdInput.value = flightId;

    // تحديد العناصر المراد تحديثها لإزالة رسالة التحميل
    const detailsContainer = document.getElementById('flight-details-container'); // افترض هذا الـ ID في HTML

    // إخفاء الـ loading message وعرض محتوى التفاصيل
    const hideLoadingAndShowDetails = (flight) => {
        // تحديث العنوان الرئيسي
        const titleElement = document.getElementById('flight-title');
        if (titleElement) titleElement.textContent = `رحلة ${flight.airline} إلى ${flight.destination}`;

        // تحديث حقول التفاصيل
        const destinationElement = document.getElementById('detail-destination');
        if (destinationElement) destinationElement.textContent = flight.destination;

        const airlineElement = document.getElementById('detail-airline');
        if (airlineElement) airlineElement.textContent = flight.airline;

        const priceElement = document.getElementById('detail-price');
        if (priceElement) priceElement.textContent = `${flight.price.toLocaleString()} ج.م`;

        const flightNumberElement = document.getElementById('detail-flight-number');
        if (flightNumberElement) flightNumberElement.textContent = flight.id;

        // إزالة رسالة التحميل في الهيكل (إذا كانت موجودة في الهيكل)
        // إذا كان لديك طريقة أخرى لإزالة التحميل، استخدمها
        const loadingMsg = document.getElementById('flight-details-loading-message');
        if (loadingMsg) loadingMsg.style.display = 'none';

        if (detailsContainer) detailsContainer.style.display = 'block';
    }


    try {
        const response = await fetch(`${BASE_URL}/api/flights/${flightId}`);
        const result = await response.json();

        if (response.ok && result.data) {
            const flight = result.data;
            document.title = `${flight.airline} إلى ${flight.destination}`;
            hideLoadingAndShowDetails(flight); // تحديث الواجهة

        } else {
            console.error("Failed to fetch flight details:", result.error || "خطأ غير معروف");
        }
    } catch (error) {
        console.error("Error loading flight details:", error);
    }
}


/** 💡 وظيفة التعامل مع نموذج تأكيد الحجز (مكتملة لإرسال الطلب) */
async function handleBooking() {
    const form = document.getElementById('booking-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const bookingMessage = document.getElementById('booking-message');
        const confirmBtn = document.getElementById('confirm-booking-btn');
        
        // 1. استخراج البيانات
        const flightId = document.getElementById('booking-flight-id').value;
        const username = localStorage.getItem('currentUsername');
        
        // 🚨 أضف هذا التتبع للتحقق من البيانات قبل الإرسال
        console.log('Attempting to book flight...');
        console.log('Flight ID:', flightId);
        console.log('Username:', username);
        
        if (!flightId || !username) {
            displayMessage(bookingMessage, 'alert-danger', 'يجب تسجيل الدخول وتحديد الرحلة أولاً.');
            confirmBtn.disabled = false;
            return;
        }

        confirmBtn.disabled = true;
        displayMessage(bookingMessage, 'd-none', '');

        try {
            const response = await fetch(`${BASE_URL}/api/book-flight`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ flight_id: flightId, username: username })
            });

            const result = await response.json();
            
            if (response.ok) {
                // النجاح
                
                // 1. عرض رسالة النجاح
                displayMessage(bookingMessage, 'تم تأكيد حجزك بنجاح!', 'success');
                
                // 2. إعادة التوجيه إلى صفحة الحجوزات بعد 1.5 ثانية (لتفادي اختفاء الرسالة سريعاً)
                setTimeout(() => {
                    window.location.href = 'my_bookings.html'; 
                }, 1500); 

            } else {
                // فشل من الخادم (مثلاً 400 أو 500)
                const errorMessage = result.message || result.error || 'فشل الحجز. تحقق من البيانات.';
                displayMessage(bookingMessage, 'alert-danger', `فشل الحجز: ${errorMessage}`);
            }

        } catch (error) {
            // فشل الاتصال بالخادم
            console.error('Connection error during booking:', error);
            displayMessage(bookingMessage, 'alert-danger', '🚨 خطأ في الاتصال بالخادم. يرجى المحاولة لاحقاً.');
        } finally {
            confirmBtn.disabled = false;
        }
    });
}

/** 💡 وظيفة التعامل مع إلغاء الحجز (DELETE Request) - تم إضافتها حديثاً */
async function handleCancelBooking(bookingId, username) {
    if (!confirm(`هل أنت متأكد من إلغاء الحجز رقم ${bookingId}؟`)) {
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}/api/bookings/${bookingId}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (response.ok) {
            alert(result.message || `تم إلغاء الحجز رقم ${bookingId} بنجاح!`);
            // إعادة تحميل الحجوزات لتحديث القائمة
            loadMyBookings(); 
        } else {
            alert(`فشل إلغاء الحجز: ${result.error || 'خطأ غير معروف في الخادم.'}`);
        }
    } catch (error) {
        console.error('Cancellation error:', error);
        alert('🚨 خطأ في الاتصال بالخادم عند محاولة الإلغاء.');
    }
}


/** 💡 وظيفة جلب وعرض حجوزات المستخدم (مكتملة لجلب البيانات وعرضها) - تم تصحيح التكرار فيها */
async function loadMyBookings() {
    const bookingsContainer = document.getElementById('bookings-container');
    const messageElement = document.getElementById('bookings-message');

    if (!bookingsContainer || !messageElement) return;

    const username = localStorage.getItem('currentUsername');
    if (!username) {
        window.location.href = 'login.html';
        return;
    }

    try {
        // ✅ استخدام المسار الصحيح: /api/bookings/username
        const response = await fetch(`${BASE_URL}/api/bookings/${username}`);
        const result = await response.json();

        if (response.ok && result.data) {
            bookingsContainer.innerHTML = '';

            if (result.data.length > 0) {
                messageElement.textContent = `مرحباً بك يا ${username}. إليك قائمة حجوزاتك:`;
                messageElement.className = 'mt-3 alert alert-info text-center fw-medium rounded-3';

                result.data.forEach(booking => {
                    const bookingCard = document.createElement('div');
                    bookingCard.className = 'card mb-3 shadow-sm';
                    
                    // ✅ تم التأكد من مفاتيح البيانات وإضافة زر الإلغاء
                    bookingCard.innerHTML = `
                        <div class="card-body">
                            <h5 class="card-title text-primary">
                                رحلة ${booking.airline} إلى ${booking.destination}
                            </h5>
                            <p><strong>رقم الحجز:</strong> ${booking.booking_id}</p>
                            <p><strong>تاريخ الحجز:</strong> ${booking.booking_date}</p>
                            <p><strong>المغادرة:</strong> ${booking.departure_date} الساعة ${booking.departure_time}</p>
                            <p><strong>السعر:</strong> ${booking.price.toLocaleString()} ج.م</p>
                            
                            <button class="btn btn-sm btn-danger cancel-booking-btn mt-2" data-booking-id="${booking.booking_id}">
                                إلغاء الحجز
                            </button>
                        </div>
                    `;
                    bookingsContainer.appendChild(bookingCard);

                    // 🚨 ربط زر الإلغاء بدالة جديدة
                    const cancelBtn = bookingCard.querySelector('.cancel-booking-btn');
                    cancelBtn.addEventListener('click', () => handleCancelBooking(booking.booking_id, username));
                });
            } else { // 🌟 هذا هو الجزء الخاص بعدم وجود حجوزات
                displayMessage(messageElement, "ليس لديك أي حجوزات حالياً.", 'warning');
            }

        } else {
            displayMessage(messageElement, `Failed to retrieve bookings: ${result.error || 'تأكد من أن الخادم يعمل.'}`, 'danger');
        }

    } catch (error) {
        displayMessage(messageElement, "🚨 فشل الاتصال بالخادم لجلب الحجوزات.", 'danger');
        console.error("Fetch Bookings Error:", error);
    }
}


// ===================================
// 6. التنفيذ عند تحميل الصفحة (Entry Point)
// ===================================

document.addEventListener('DOMContentLoaded', async () => {
    // 1. التحقق من حالة المستخدم وتحديث شريط التنقل (يجب أن يتم دائمًا)
    checkUserStatus();

    // 2. ربط نماذج البحث (مهم جداً لتشغيل أزرار البحث في index.html)
    const flightForm = document.getElementById('searchFlightsForm');
    if (flightForm) {
        flightForm.addEventListener('submit', searchFlights);
    }
    const hotelForm = document.getElementById('searchHotelsForm');
    if (hotelForm) {
        hotelForm.addEventListener('submit', searchHotels);
    }

    // 3. ربط نماذج المصادقة (مهم جداً لتشغيل أزرار الدخول والتسجيل في login.html)
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }

    // 4. إذا كنا في الصفحة الرئيسية (index.html) - العرض الأولي
    if (document.getElementById('flights-list')) {
        const flights = await fetchData('/api/flights');
        displayFlights(flights);

        const hotels = await fetchData('/api/hotels');
        displayHotels(hotels);
    }

    // 5. استدعاء الدوال الخاصة بالصفحات الأخرى
    if (document.title.includes('تفاصيل الرحلة')) {
        loadFlightDetails();
        handleBooking();
    }
    if (document.title.includes('حجوزاتي')) {
        loadMyBookings();
    }
});