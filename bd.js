// ======================== ДОБАВЛЕНА ФУНКЦИЯ ВАЛИДАЦИИ EMAIL ========================
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    return emailRegex.test(email);
}

// ======================== ИЗМЕНЕНА ФУНКЦИЯ handleRegister ========================
function handleRegister() {
    const nameElement = document.getElementById('reg-name');
    const emailElement = document.getElementById('reg-email');
    const passwordElement = document.getElementById('reg-password');

    const name = nameElement ? nameElement.value.trim() : '';
    const email = emailElement ? emailElement.value.trim() : '';
    const password = passwordElement ? passwordElement.value : '';

    if (!name || !email || !password) {
        showToast("Заполните все поля", 'warning');
        return;
    }

    // ===== НОВАЯ ПРОВЕРКА НА КОРРЕКТНЫЙ EMAIL =====
    if (!validateEmail(email)) {
        showToast("❌ Введите корректный email адрес (пример: name@domain.com)", 'error');
        // Подсвечиваем поле красным
        if (emailElement) {
            emailElement.classList.add('border-red-500', 'bg-red-50');
            setTimeout(() => {
                emailElement.classList.remove('border-red-500', 'bg-red-50');
            }, 3000);
        }
        return;
    }

    if (password.length < 4) {
        showToast("Пароль должен быть не менее 4 символов", 'warning');
        return;
    }

    let users = [];
    try {
        const stored = localStorage.getItem(STORAGE_USERS);
        users = stored ? JSON.parse(stored) : [];
    } catch (e) {
        users = [];
    }

    // Проверка на существующего пользователя
    if (users.find(u => u.email === email)) {
        showToast("Пользователь с таким email уже существует", 'error');
        return;
    }

    const newUser = {
        id: Date.now(),
        name,
        email,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
        isPro: false
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
    setCurrentUser(newUser);
    const modalElement = document.getElementById('register-modal');
    if (modalElement) modalElement.remove();

    sendNotification('Добро пожаловать в Flow!', `Рады приветствовать вас, ${name}! Начните с создания первой задачи.`, 'welcome');
    renderApp();
}

// ======================== ИЗМЕНЕНА ФУНКЦИЯ handleLogin (добавлена проверка email) ========================
function handleLogin() {
    const emailElement = document.getElementById('login-email');
    const passwordElement = document.getElementById('login-password');

    const email = emailElement ? emailElement.value.trim() : '';
    const password = passwordElement ? passwordElement.value : '';

    if (!email || !password) {
        showToast("Заполните email и пароль", 'warning');
        return;
    }

    // ===== ПРОВЕРКА НА КОРРЕКТНЫЙ EMAIL ПРИ ВХОДЕ =====
    if (!validateEmail(email)) {
        showToast("❌ Введите корректный email адрес", 'error');
        if (emailElement) {
            emailElement.classList.add('border-red-500', 'bg-red-50');
            setTimeout(() => {
                emailElement.classList.remove('border-red-500', 'bg-red-50');
            }, 3000);
        }
        return;
    }

    let users = [];
    try {
        const stored = localStorage.getItem(STORAGE_USERS);
        users = stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error("Ошибка чтения пользователей", e);
        showToast("Ошибка загрузки данных", 'error');
        return;
    }

    const user = users.find(u => u.email === email && u.passwordHash === hashPassword(password));
    if (!user) {
        showToast("Неверный email или пароль", 'error');
        return;
    }

    setCurrentUser(user);
    const modalElement = document.getElementById('login-modal');
    if (modalElement) modalElement.remove();

    sendNotification('Добро пожаловать!', `Рады видеть вас снова, ${user.name}!`, 'welcome');
    renderApp();
}

// ======================== ДОБАВЛЕНА ВАЛИДАЦИЯ ПРЯМО В HTML ПОЛЯ EMAIL ПРИ РЕГИСТРАЦИИ ========================
// Обновляем функцию switchToRegister с добавлением атрибута oninput для проверки в реальном времени
function switchToRegister() {
    const modalElement = document.querySelector('.fixed.inset-0');
    if (modalElement) modalElement.remove();

    const modal = document.createElement('div');
    modal.id = 'register-modal';
    modal.className = 'fixed inset-0 bg-black/60 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-3xl w-full max-w-md p-8 relative">
            <button onclick="this.closest('.fixed').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                <i class="fa-solid fa-times text-xl"></i>
            </button>
            <h2 class="text-3xl font-bold text-center mb-2">Регистрация</h2>
            <p class="text-center text-gray-500 mb-6">Начните планировать с Flow</p>
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium mb-1">Имя</label>
                    <input id="reg-name" type="text" class="w-full border border-gray-300 rounded-2xl p-3" placeholder="Алексей">
                </div>
                <div>
                    <label class="block text-sm font-medium mb-1">Email</label>
                    <input id="reg-email" type="email" class="w-full border border-gray-300 rounded-2xl p-3" placeholder="mail@example.com" 
                           oninput="validateEmailField(this)">
                    <span id="email-error" class="text-red-500 text-xs mt-1 hidden">Введите корректный email</span>
                </div>
                <div>
                    <label class="block text-sm font-medium mb-1">Пароль</label>
                    <input id="reg-password" type="password" class="w-full border border-gray-300 rounded-2xl p-3" placeholder="минимум 4 символа">
                </div>
                <button onclick="handleRegister()" class="w-full bg-gradient-to-r from-purple-600 to-violet-600 text-white py-3 rounded-2xl font-semibold">
                    Создать аккаунт
                </button>
                <p class="text-center text-sm text-gray-500">
                    Уже есть аккаунт? 
                    <button onclick="switchToLogin()" class="text-purple-600 font-medium">Войти</button>
                </p>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// ======================== НОВАЯ ФУНКЦИЯ ДЛЯ ПРОВЕРКИ EMAIL В РЕАЛЬНОМ ВРЕМЕНИ ========================
function validateEmailField(input) {
    const email = input.value.trim();
    const errorSpan = document.getElementById('email-error');
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;

    if (email !== '' && !emailRegex.test(email)) {
        input.classList.add('border-red-500', 'bg-red-50');
        if (errorSpan) errorSpan.classList.remove('hidden');
    } else {
        input.classList.remove('border-red-500', 'bg-red-50');
        if (errorSpan) errorSpan.classList.add('hidden');
    }
}