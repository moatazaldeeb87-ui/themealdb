// ===========================================
// main.js - كود التطبيق الكامل
// ===========================================

// حالة القائمة الجانبية
let isNavOpen = false;

// كائن لحالة التحقق من صحة المدخلات في نموذج التواصل
let validationChecks = {
    name: false,
    email: false,
    phone: false,
    age: false,
    password: false,
    repassword: false
};

// ===========================================
// I. وظائف التحكم بالقائمة (Side Nav Menu)
// ===========================================

/**
 * دالة لفتح وإغلاق القائمة الجانبية (Sidebar) مع الـ Animation
 */
$('#navToggle').on('click', function() {
    if (isNavOpen) {
        // إذا كانت مفتوحة: إغلاق
        closeSideNav();
    } else {
        // إذا كانت مغلقة: فتح
        $('#sideNavMenu').addClass('open');
        $('#mainContent').addClass('shifted');
        $('#menuIcon').removeClass('fa-bars').addClass('fa-times');

        // إظهار الروابط مع الـ Animation المتتابع
        $('#sideNavMenu ul li').each(function(index) {
            $(this).css({
                'transition-delay': `${index * 0.1}s`, // تأخير متتابع
                'opacity': '1',
                'top': '0'
            });
        });
        isNavOpen = true;
    }
});

/**
 * دالة بسيطة لغلق القائمة الجانبية (للاستدعاء من الروابط الداخلية)
 */
function closeSideNav() {
    $('#sideNavMenu').removeClass('open');
    $('#mainContent').removeClass('shifted');
    $('#menuIcon').removeClass('fa-times').addClass('fa-bars');
    
    // إخفاء الروابط مع الـ Animation العكسي المتتابع
    $('#sideNavMenu ul li').each(function(index) {
        $(this).css({
            'transition-delay': `${(4 - index) * 0.1}s`, 
            'opacity': '0',
            'top': '30px'
        });
    });
    isNavOpen = false;
}

// الاستماع لضغط الروابط في القائمة (للانتقال بين الأقسام)
$('#sideNavMenu ul li').on('click', function() {
    closeSideNav(); // إغلاق القائمة
    const section = $(this).data('section');
    $('#displaySection').html(''); // مسح المحتوى القديم

    if (section === 'search') {
        displaySearchInputs();
    } else if (section === 'categories') {
        getCategories();
    } else if (section === 'area') {
        getAreas();
    } else if (section === 'ingredients') {
        getIngredients();
    } else if (section === 'contact') {
        displayContactForm();
    }
});


// ===========================================
// II. وظائف عرض الوجبات والبحث (Meals Display & Search)
// ===========================================

// جلب الوجبات الأولية عند تحميل الصفحة
$(document).ready(function() {
    getMealsBySearch(''); // البحث بسلسلة فارغة لعرض الوجبات الرئيسية
    setupFormValidation(); // تهيئة التحقق من النموذج فورًا
});

/**
 * تجلب الوجبات بناءً على الاسم أو البحث الفارغ.
 */
async function getMealsBySearch(name) {
    $('#displaySection').html('<div class="text-center my-5"><i class="fas fa-spinner fa-spin fa-3x text-white"></i></div>');
    
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${name}`);
    const data = await response.json();
    
    displayMeals(data.meals);
}

/**
 * تجلب الوجبات بناءً على الحرف الأول.
 */
async function getMealsByFirstLetter(letter) {
    $('#displaySection').html('<div class="text-center my-5"><i class="fas fa-spinner fa-spin fa-3x text-white"></i></div>');
    
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?f=${letter}`);
    const data = await response.json();
    
    displayMeals(data.meals);
}


/**
 * دالة عرض الوجبات العامة (عرض 20 كارت كحد أقصى)
 */
function displayMeals(meals) {
    let cartoona = ``;
    
    if (!meals || meals.length === 0) {
        $('#displaySection').html('<p class="text-center text-danger h3 mt-5">No meals found. Try a different search.</p>');
        return;
    }
    
    const maxMeals = Math.min(meals.length, 20); 

    for (let i = 0; i < maxMeals; i++) {
        const meal = meals[i];
        // التأكد من وجود idMeal قبل العرض
        if (!meal.idMeal) continue; 
        
        cartoona += `
            <div class="col-md-3 p-3">
                <div class="meal-card rounded-3 overflow-hidden" data-meal-id="${meal.idMeal}">
                    <img src="${meal.strMealThumb}" class="w-100" alt="${meal.strMeal}">
                    <div class="meal-layer d-flex align-items-center justify-content-center p-2">
                        <p class="h4">${meal.strMeal}</p>
                    </div>
                </div>
            </div>
        `;
    }
    $('#displaySection').html(cartoona);
    
    // إضافة الـ Event Listener لعرض التفاصيل
    $('.meal-card').on('click', function() {
        const mealId = $(this).data('meal-id');
        getMealDetails(mealId);
    });
}

/**
 * وظيفة الفلترة العامة (تستخدم لـ Categories, Area, Ingredients)
 */
async function getFilteredMeals(filterType, value) {
    $('#displaySection').html('<div class="text-center my-5"><i class="fas fa-spinner fa-spin fa-3x text-white"></i></div>');

    let url;
    if (filterType === 'c') { 
        url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${value}`;
    } else if (filterType === 'a') {
        url = `https://www.themealdb.com/api/json/v1/1/filter.php?a=${value}`;
    } else if (filterType === 'i') {
        url = `https://www.themealdb.com/api/json/v1/1/filter.php?i=${value}`;
    }
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        displayMeals(data.meals); 
    } catch (error) {
        $('#displaySection').html('<p class="text-center text-danger h3 mt-5">Error loading meals.</p>');
    }
}


// ===========================================
// III. وظائف الأقسام (Search, Categories, Area, Ingredients)
// ===========================================

/**
 * يعرض حقول البحث (بالاسم والحرف الأول)
 */
function displaySearchInputs() {
    const searchHTML = `
        <div class="row g-4">
            <div class="col-md-6">
                <input type="text" id="searchByName" class="form-control bg-dark text-white" placeholder="Search by Meal Name">
            </div>
            <div class="col-md-6">
                <input type="text" id="searchByLetter" class="form-control bg-dark text-white" placeholder="Search by First Letter">
            </div>
        </div>
        <div id="searchResults" class="row mt-4">
            </div>
    `;
    $('#displaySection').html(searchHTML);

    $('#searchByName').on('input', function() {
        const name = $(this).val();
        getMealsBySearch(name);
    });

    $('#searchByLetter').on('input', function() {
        const letter = $(this).val().charAt(0);
        getMealsByFirstLetter(letter);
    });
}

// ------------------- Categories -------------------

async function getCategories() {
    $('#displaySection').html('<div class="text-center my-5"><i class="fas fa-spinner fa-spin fa-3x text-white"></i></div>');
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/categories.php`);
    const data = await response.json();
    displayCategoriesCards(data.categories);
}

function displayCategoriesCards(categories) {
    let cartoona = ``;
    for (const category of categories) {
        cartoona += `
            <div class="col-md-3 p-3">
                <div class="meal-card rounded-3 overflow-hidden position-relative" data-category-name="${category.strCategory}">
                    <img src="${category.strCategoryThumb}" class="w-100" alt="${category.strCategory}">
                    <div class="meal-layer d-flex flex-column align-items-center justify-content-center p-2 text-center">
                        <h4 class="h5">${category.strCategory}</h4>
                        <p class="small text-white-50">${category.strCategoryDescription.substring(0, 80)}...</p>
                    </div>
                </div>
            </div>
        `;
    }
    $('#displaySection').html(cartoona);
    
    $('.meal-card').on('click', function() {
        const categoryName = $(this).data('category-name');
        getFilteredMeals('c', categoryName); 
    });
}

// ------------------- Area -------------------

async function getAreas() {
    $('#displaySection').html('<div class="text-center my-5"><i class="fas fa-spinner fa-spin fa-3x text-white"></i></div>');
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/list.php?a=list`);
    const data = await response.json();
    displayAreaCards(data.meals); 
}

function displayAreaCards(areas) {
    let cartoona = ``;
    for (const area of areas) {
        // تصميم يعتمد على النص والأيقونة (لأن الـ API لا توفر صورًا للمناطق)
        cartoona += `
            <div class="col-md-3 p-3">
                <div class="area-card text-center" data-area-name="${area.strArea}">
                    <i class="fas fa-home fa-4x mb-2 text-white-50"></i>
                    <h4 class="h5 text-white">${area.strArea}</h4>
                </div>
            </div>
        `;
    }
    $('#displaySection').html(cartoona);
    
    $('.area-card').on('click', function() {
        const areaName = $(this).data('area-name');
        getFilteredMeals('a', areaName); 
    });
}

// ------------------- Ingredients -------------------

async function getIngredients() {
    $('#displaySection').html('<div class="text-center my-5"><i class="fas fa-spinner fa-spin fa-3x text-white"></i></div>');
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/list.php?i=list`);
    const data = await response.json();
    // عرض 20 مكون فقط
    displayIngredientsCards(data.meals.slice(0, 20)); 
}

function displayIngredientsCards(ingredients) {
    let cartoona = ``;
    for (const ingredient of ingredients) {
        // تصميم يعتمد على النص والأيقونة (لأن الـ API لا توفر صورًا للمكونات)
        cartoona += `
            <div class="col-md-3 p-3">
                <div class="ingredient-card text-center" data-ingredient-name="${ingredient.strIngredient}">
                    <i class="fas fa-utensils fa-4x mb-2 text-white-50"></i>
                    <h4 class="h5 text-white">${ingredient.strIngredient}</h4>
                    <p class="small text-white-50">${ingredient.strDescription.substring(0, 80)}...</p>
                </div>
            </div>
        `;
    }
    $('#displaySection').html(cartoona);
    
    $('.ingredient-card').on('click', function() {
        const ingredientName = $(this).data('ingredient-name');
        getFilteredMeals('i', ingredientName); 
    });
}

// ===========================================
// IV. وظائف تفاصيل الوجبة (Meal Details)
// ===========================================

async function getMealDetails(mealId) {
    $('#displaySection').html('<div class="text-center my-5"><i class="fas fa-spinner fa-spin fa-3x text-white"></i></div>');

    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
    const data = await response.json();
    
    if (data.meals && data.meals.length > 0) {
        displayFullDetails(data.meals[0]);
    } else {
        $('#displaySection').html('<p class="text-center text-danger">Details not found.</p>');
    }
}

function displayFullDetails(meal) {
    let ingredientsList = '';
    // استخراج المكونات والكميات (Recipes)
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient) {
            ingredientsList += `<li class="alert alert-info py-1 px-3 me-2 mb-2 d-inline-block">${measure} ${ingredient}</li>`;
        }
    }

    // عرض الـ Tags
    const tags = meal.strTags ? meal.strTags.split(',').map(tag => 
        `<li class="alert alert-danger py-1 px-3 me-2 mb-2 d-inline-block">${tag.trim()}</li>`).join('') : '';

    const detailsHTML = `
        <div class="row">
            <div class="col-md-4 text-center">
                <img src="${meal.strMealThumb}" class="w-100 rounded-3" alt="${meal.strMeal}">
                <h2 class="mt-3">${meal.strMeal}</h2>
            </div>
            <div class="col-md-8">
                <h2>Instructions</h2>
                <p>${meal.strInstructions}</p>
                <p><strong>Area:</strong> ${meal.strArea}</p>
                <p><strong>Category:</strong> ${meal.strCategory}</p>
                
                <h3>Recipes:</h3>
                <ul class="list-unstyled d-flex flex-wrap">${ingredientsList}</ul>
                
                <h3>Tags:</h3>
                <ul class="list-unstyled d-flex flex-wrap">${tags || 'N/A'}</ul>
                
                <a target="_blank" href="${meal.strSource}" class="btn btn-success me-2">Source</a>
                <a target="_blank" href="${meal.strYoutube}" class="btn btn-danger">Youtube</a>
            </div>
        </div>
    `;
    $('#displaySection').html(detailsHTML);
}

// ===========================================
// V. وظائف نموذج التواصل (Contact Us Form & Regex)
// ===========================================

/**
 * يعرض نموذج التسجيل
 */
function displayContactForm() {
    const formHTML = `
        <div class="row justify-content-center">
            <div class="col-md-8">
                <h2 class="text-center mb-4">Sign Up</h2>
                <form id="contactForm">
                    <div class="row">
                        <div class="col-md-6 mb-3">
                            <input type="text" id="nameInput" class="form-control bg-dark text-white" placeholder="Enter Your Name">
                            <div class="alert alert-danger mt-1 d-none" id="nameAlert">Invalid Name (letters only)</div>
                        </div>
                        <div class="col-md-6 mb-3">
                            <input type="email" id="emailInput" class="form-control bg-dark text-white" placeholder="Enter Your Email">
                            <div class="alert alert-danger mt-1 d-none" id="emailAlert">Invalid Email format</div>
                        </div>
                        <div class="col-md-6 mb-3">
                            <input type="text" id="phoneInput" class="form-control bg-dark text-white" placeholder="Enter Your Phone">
                            <div class="alert alert-danger mt-1 d-none" id="phoneAlert">Invalid Phone Number (10-14 digits)</div>
                        </div>
                        <div class="col-md-6 mb-3">
                            <input type="number" id="ageInput" class="form-control bg-dark text-white" placeholder="Enter Your Age">
                            <div class="alert alert-danger mt-1 d-none" id="ageAlert">Age must be between 18 and 99</div>
                        </div>
                        <div class="col-md-6 mb-3">
                            <input type="password" id="passwordInput" class="form-control bg-dark text-white" placeholder="Enter Your Password">
                            <div class="alert alert-danger mt-1 d-none" id="passwordAlert">Min 8 chars, 1 uppercase, 1 lowercase, 1 number</div>
                        </div>
                        <div class="col-md-6 mb-3">
                            <input type="password" id="repasswordInput" class="form-control bg-dark text-white" placeholder="Re-enter Password">
                            <div class="alert alert-danger mt-1 d-none" id="repasswordAlert">Passwords do not match</div>
                        </div>
                    </div>
                    <div class="text-center">
                        <button type="submit" id="submitBtn" class="btn btn-danger mt-3" disabled>Submit</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    $('#displaySection').html(formHTML);
    // إعادة ربط الـ Event Listeners بعد إنشاء عناصر النموذج
    setupFormValidation();
}

/**
 * تتحقق من صحة جميع المدخلات وتفعل زر الإرسال إذا كانت جميعها صحيحة
 */
function validateForm() {
    const allValid = Object.values(validationChecks).every(val => val === true);
    $('#submitBtn').prop('disabled', !allValid);
}

/**
 * تجهز الـ Event Listeners وقواعد الـ Regex لكل حقل
 */
function setupFormValidation() {
    // Name Validation
    $('#nameInput').on('input', function() {
        const nameRegex = /^[a-zA-Z\s]+$/;
        const isValid = nameRegex.test($(this).val());
        validationChecks.name = isValid;
        $('#nameAlert').toggleClass('d-none', isValid);
        validateForm();
    });

    // Email Validation
    $('#emailInput').on('input', function() {
        const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
        const isValid = emailRegex.test($(this).val());
        validationChecks.email = isValid;
        $('#emailAlert').toggleClass('d-none', isValid);
        validateForm();
    });

    // Phone Validation
    $('#phoneInput').on('input', function() {
        const phoneRegex = /^\+?\d{10,14}$/; 
        const isValid = phoneRegex.test($(this).val());
        validationChecks.phone = isValid;
        $('#phoneAlert').toggleClass('d-none', isValid);
        validateForm();
    });
    
    // Age Validation
    $('#ageInput').on('input', function() {
        const age = parseInt($(this).val());
        const isValid = age >= 18 && age <= 99;
        validationChecks.age = isValid;
        $('#ageAlert').toggleClass('d-none', isValid);
        validateForm();
    });

    // Password Validation
    $('#passwordInput').on('input', function() {
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,16}$/;
        const passwordValue = $(this).val();
        const isValid = passwordRegex.test(passwordValue);
        validationChecks.password = isValid;
        $('#passwordAlert').toggleClass('d-none', isValid);
        
        // تحديث حالة الـ Re-password فوراً
        const repasswordValue = $('#repasswordInput').val();
        const isRepasswordMatch = (passwordValue === repasswordValue && repasswordValue.length > 0 && isValid);
        validationChecks.repassword = isRepasswordMatch;
        $('#repasswordAlert').toggleClass('d-none', isRepasswordMatch);
        
        validateForm();
    });
    
    // Re-password Validation
    $('#repasswordInput').on('input', function() {
        const passwordValue = $('#passwordInput').val();
        const repasswordValue = $(this).val();
        const isValid = (passwordValue === repasswordValue && repasswordValue.length > 0 && validationChecks.password);
        validationChecks.repassword = isValid;
        $('#repasswordAlert').toggleClass('d-none', isValid);
        validateForm();
    });
}