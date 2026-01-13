// auth.js - Управление авторизацией и регистрацией

class Auth {
    constructor() {
        this.db = window.db;
        this.checkAuth();
    }

    // Проверка авторизации
    checkAuth() {
        const user = this.db.getCurrentUser();
        if (user) {
            this.updateUIForLoggedIn(user);
        } else {
            this.updateUIForGuest();
        }
    }

    // Регистрация
    async register(formData) {
        // Валидация данных
        const errors = this.validateRegistration(formData);
        if (errors.length > 0) {
            return { success: false, errors };
        }

        // Регистрация в базе данных
        const result = this.db.register(formData);
        
        if (result.success) {
            this.updateUIForLoggedIn(result.user);
            this.showNotification('Регистрация успешна! Добро пожаловать!', 'success');
            return { success: true, user: result.user };
        } else {
            return { success: false, errors: [result.message] };
        }
    }

    // Авторизация
    async login(email, password) {
        // Валидация
        if (!email || !password) {
            return { success: false, errors: ['Заполните все поля'] };
        }

        const result = this.db.login(email, password);
        
        if (result.success) {
            this.updateUIForLoggedIn(result.user);
            this.showNotification('Вход выполнен успешно!', 'success');
            return { success: true, user: result.user };
        } else {
            return { success: false, errors: [result.message] };
        }
    }

    // Выход
    logout() {
        if (confirm('Вы уверены, что хотите выйти?')) {
            this.db.logout();
            this.updateUIForGuest();
            this.showNotification('Вы вышли из аккаунта', 'info');
            window.location.href = 'index.html';
        }
    }

    // Обновление профиля
    async updateProfile(userId, updates) {
        const result = this.db.updateProfile(userId, updates);
        
        if (result.success) {
            this.showNotification('Профиль успешно обновлен', 'success');
            // Перезагружаем страницу для обновления данных
            setTimeout(() => location.reload(), 1500);
        }
        
        return result;
    }

    // Валидация регистрации
    validateRegistration(data) {
        const errors = [];

        if (!data.name || data.name.trim().length < 2) {
            errors.push('Имя должно содержать минимум 2 символа');
        }

        if (!data.email || !this.validateEmail(data.email)) {
            errors.push('Введите корректный email');
        }

        if (!data.password || data.password.length < 6) {
            errors.push('Пароль должен содержать минимум 6 символов');
        }

        if (data.password !== data.confirmPassword) {
            errors.push('Пароли не совпадают');
        }

        if (!data.phone || !this.validatePhone(data.phone)) {
            errors.push('Введите корректный номер телефона');
        }

        return errors;
    }

    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    validatePhone(phone) {
        const re = /^[\d\s\-\+\(\)]+$/;
        return re.test(phone) && phone.replace(/\D/g, '').length >= 10;
    }

    // Обновление интерфейса для авторизованного пользователя
    updateUIForLoggedIn(user) {
        // Обновляем меню профиля
        const profileMenu = document.querySelector('.profile-menu');
        if (profileMenu) {
            const profileIcon = profileMenu.querySelector('.profile-icon');
            if (profileIcon) {
                profileIcon.innerHTML = `
                    <i class="fas fa-user-circle"></i>
                    <span style="font-size: 0.9rem; margin-left: 5px;">${user.name.split(' ')[0]}</span>
                `;
            }
        }

        // Обновляем ссылки в меню
        document.querySelectorAll('a[href="login.html"]').forEach(link => {
            link.href = 'profile.html';
            link.innerHTML = '<i class="fas fa-user"></i> Профиль';
        });

        // Показываем кнопку выхода
        document.querySelectorAll('#logoutBtn').forEach(btn => {
            btn.style.display = 'block';
            btn.onclick = (e) => {
                e.preventDefault();
                this.logout();
            };
        });

        // Обновляем данные на странице профиля
        if (window.location.pathname.includes('profile.html')) {
            this.updateProfilePage(user);
        }
    }

    // Обновление интерфейса для гостя
    updateUIForGuest() {
        document.querySelectorAll('a[href="profile.html"]').forEach(link => {
            link.href = 'login.html';
            link.innerHTML = '<i class="fas fa-sign-in-alt"></i> Войти';
        });

        document.querySelectorAll('#logoutBtn').forEach(btn => {
            btn.style.display = 'none';
        });
    }

    // Обновление страницы профиля
    updateProfilePage(user) {
        // Обновляем имя
        const nameElements = document.querySelectorAll('.profile-info h2');
        nameElements.forEach(el => {
            if (el) el.textContent = user.name;
        });

        // Обновляем статистику
        document.querySelectorAll('.stat-number').forEach((el, index) => {
            if (index === 0) el.textContent = user.ordersCount || 0;
            if (index === 1) el.textContent = user.favoritesCount || 0;
            if (index === 2) el.textContent = user.rating || 0;
        });

        // Обновляем личную информацию
        document.querySelectorAll('.info-value').forEach((el, index) => {
            switch(index) {
                case 0: el.textContent = user.name; break;
                case 1: el.textContent = user.email; break;
                case 2: el.textContent = user.phone; break;
                case 3: el.textContent = user.city; break;
                case 4: el.textContent = user.registrationDate; break;
            }
        });
    }

    // Показать уведомление
    showNotification(message, type = 'info') {
        // Используем существующую систему уведомлений или создаем новую
        if (window.notifications) {
            window.notifications.show(message, type);
        } else {
            alert(message);
        }
    }

    // Проверка авторизации при загрузке страницы
    requireAuth() {
        const user = this.db.getCurrentUser();
        if (!user) {
            this.showNotification('Для доступа к этой странице необходимо авторизоваться', 'error');
            setTimeout(() => window.location.href = 'login.html', 2000);
            return false;
        }
        return user;
    }
}

// Создаем глобальный экземпляр Auth
const auth = new Auth();
window.auth = auth;