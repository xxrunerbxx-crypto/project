// database.js - Управление базой данных в localStorage

class Database {
    constructor() {
        this.initDatabase();
    }

    // Инициализация базы данных
    initDatabase() {
        // Пользователи
        if (!localStorage.getItem('users')) {
            const defaultUsers = [
                {
                    id: 1,
                    email: 'demo@postershop.ru',
                    password: 'demo123',
                    name: 'Демо Пользователь',
                    phone: '+7 (999) 123-45-67',
                    city: 'Москва',
                    avatar: null,
                    registrationDate: '2024-01-15',
                    role: 'user',
                    ordersCount: 5,
                    favoritesCount: 12,
                    rating: 4.8
                }
            ];
            localStorage.setItem('users', JSON.stringify(defaultUsers));
        }

        // Текущий пользователь
        if (!localStorage.getItem('currentUser')) {
            localStorage.setItem('currentUser', JSON.stringify(null));
        }

        // Заказы
        if (!localStorage.getItem('orders')) {
            const defaultOrders = [
                {
                    id: 'PS-2024-001',
                    userId: 1,
                    date: '2024-01-15 14:30:00',
                    items: [
                        { name: 'Постер с BMW M4', price: 4999, quantity: 1 }
                    ],
                    total: 4999,
                    status: 'delivered',
                    deliveryAddress: 'ул. Автомобильная, 12, кв. 45',
                    deliveryDate: '2024-01-18',
                    paymentMethod: 'card'
                },
                {
                    id: 'PS-2024-002',
                    userId: 1,
                    date: '2024-01-20 10:15:00',
                    items: [
                        { name: 'Постер с Porsche 911', price: 7999, quantity: 1 }
                    ],
                    total: 7999,
                    status: 'processing',
                    deliveryAddress: 'ул. Автомобильная, 12, кв. 45',
                    deliveryDate: null,
                    paymentMethod: 'yoomoney'
                }
            ];
            localStorage.setItem('orders', JSON.stringify(defaultOrders));
        }

        // Товары
        if (!localStorage.getItem('products')) {
            const products = {
                frames: [
                    { id: 'frame_classic', name: 'Классическая рамка', price: 499, description: 'Простая деревянная рамка' },
                    { id: 'frame_modern', name: 'Современная рамка', price: 799, description: 'Металлическая рамка' },
                    { id: 'frame_premium', name: 'Премиум рамка', price: 1299, description: 'Рамка со стеклом' },
                    { id: 'frame_none', name: 'Без рамки', price: 0, description: 'Только постер' }
                ],
                cars: [
                    { id: 'car_sport', name: 'Спортивный', price: 2999, description: 'Динамичный дизайн' },
                    { id: 'car_classic', name: 'Классический', price: 3499, description: 'Ретро стиль' },
                    { id: 'car_suv', name: 'Внедорожник', price: 3299, description: 'Мощный и стильный' },
                    { id: 'car_custom', name: 'Кастомный', price: 3999, description: 'По вашему фото' }
                ],
                extras: [
                    { id: 'extra_background', name: 'Смена фона', price: 500, description: 'Замена фона на выбранный' },
                    { id: 'extra_logo', name: 'Добавление логотипа', price: 300, description: 'Ваш логотип на постере' },
                    { id: 'extra_text', name: 'Текст на постере', price: 200, description: 'Добавление надписи' },
                    { id: 'extra_fast', name: 'Срочное изготовление', price: 1000, description: 'Готово за 24 часа' }
                ]
            };
            localStorage.setItem('products', JSON.stringify(products));
        }

        // Избранное
        if (!localStorage.getItem('favorites')) {
            localStorage.setItem('favorites', JSON.stringify({}));
        }

        // Токены сброса пароля
        if (!localStorage.getItem('resetTokens')) {
            localStorage.setItem('resetTokens', JSON.stringify({}));
        }

        // Отзывы
        if (!localStorage.getItem('reviews')) {
            const defaultReviews = [
                {
                    id: 1,
                    userId: 1,
                    userName: 'Александр',
                    userAvatar: null,
                    targetId: 'frame_premium',
                    targetType: 'frame',
                    targetName: 'Премиум рамка',
                    rating: 5,
                    title: 'Отличное качество!',
                    text: 'Рамка премиум-класса полностью оправдала свою стоимость. Качество материалов на высшем уровне, стекло защищает постер от пыли и выгорания. Рекомендую!',
                    date: '2024-01-20T10:30:00Z',
                    verified: true,
                    likes: 12
                },
                {
                    id: 2,
                    userId: 1,
                    userName: 'Елена',
                    userAvatar: null,
                    targetId: 'car_sport',
                    targetType: 'car',
                    targetName: 'Спортивный автомобиль',
                    rating: 4,
                    title: 'Хороший результат',
                    text: 'Заказывала постер с BMW для мужа на день рождения. Дизайн получился стильным и современным. Единственное - хотелось бы больше вариантов фона.',
                    date: '2024-01-18T14:20:00Z',
                    verified: true,
                    likes: 8
                }
            ];
            localStorage.setItem('reviews', JSON.stringify(defaultReviews));
        }

        // Рейтинги
        if (!localStorage.getItem('ratings')) {
            localStorage.setItem('ratings', JSON.stringify({}));
        }

        // Лайки отзывов
        if (!localStorage.getItem('likedReviews')) {
            localStorage.setItem('likedReviews', JSON.stringify({}));
        }
    }

    // ВОССТАНОВЛЕНИЕ ПАРОЛЯ
    requestPasswordReset(email) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email);
        
        if (!user) {
            return { success: false, message: 'Пользователь с таким email не найден' };
        }

        // Генерируем токен для сброса пароля
        const resetToken = this.generateResetToken();
        const resetExpires = Date.now() + 3600000; // 1 час

        // Сохраняем токен в localStorage
        const resetTokens = JSON.parse(localStorage.getItem('resetTokens'));
        resetTokens[resetToken] = {
            userId: user.id,
            expires: resetExpires
        };
        localStorage.setItem('resetTokens', JSON.stringify(resetTokens));

        // В реальном приложении здесь была бы отправка email
        console.log(`Ссылка для сброса пароля: reset-password.html?token=${resetToken}`);
        
        return { 
            success: true, 
            message: 'Инструкции по сбросу пароля отправлены на email',
            // Для демо версии возвращаем токен
            token: resetToken
        };
    }

    validateResetToken(token) {
        const resetTokens = JSON.parse(localStorage.getItem('resetTokens'));
        const tokenData = resetTokens[token];
        
        if (!tokenData) {
            return { valid: false, message: 'Неверный токен' };
        }
        
        if (Date.now() > tokenData.expires) {
            delete resetTokens[token];
            localStorage.setItem('resetTokens', JSON.stringify(resetTokens));
            return { valid: false, message: 'Срок действия токена истек' };
        }
        
        return { valid: true, userId: tokenData.userId };
    }

    resetPassword(token, newPassword) {
        const validation = this.validateResetToken(token);
        
        if (!validation.valid) {
            return validation;
        }
        
        const users = this.getUsers();
        const userIndex = users.findIndex(u => u.id === validation.userId);
        
        if (userIndex === -1) {
            return { success: false, message: 'Пользователь не найден' };
        }
        
        // Обновляем пароль
        users[userIndex].password = newPassword;
        localStorage.setItem('users', JSON.stringify(users));
        
        // Удаляем использованный токен
        const resetTokens = JSON.parse(localStorage.getItem('resetTokens'));
        delete resetTokens[token];
        localStorage.setItem('resetTokens', JSON.stringify(resetTokens));
        
        return { success: true, message: 'Пароль успешно изменен' };
    }

    generateResetToken() {
        return Math.random().toString(36).substring(2) + 
               Date.now().toString(36) + 
               Math.random().toString(36).substring(2);
    }

    // РЕЙТИНГИ И ОТЗЫВЫ
    addReview(reviewData) {
        const reviews = this.getReviews();
        
        const newReview = {
            id: Date.now(),
            ...reviewData,
            date: new Date().toISOString(),
            verified: false,
            likes: 0
        };
        
        reviews.push(newReview);
        localStorage.setItem('reviews', JSON.stringify(reviews));
        
        // Пересчитываем средний рейтинг
        this.updateAverageRating(reviewData.targetId, reviewData.targetType);
        
        return { success: true, review: newReview };
    }

    getReviews(filter = {}) {
        const reviews = JSON.parse(localStorage.getItem('reviews')) || [];
        
        // Фильтрация
        if (filter.targetId && filter.targetType) {
            return reviews.filter(r => 
                r.targetId === filter.targetId && 
                r.targetType === filter.targetType
            );
        }
        
        if (filter.userId) {
            return reviews.filter(r => r.userId === filter.userId);
        }
        
        // Сортировка по дате (новые первые)
        return reviews.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    likeReview(reviewId, userId) {
        const reviews = this.getReviews();
        const reviewIndex = reviews.findIndex(r => r.id === reviewId);
        
        if (reviewIndex === -1) {
            return { success: false, message: 'Отзыв не найден' };
        }
        
        const review = reviews[reviewIndex];
        
        // Проверяем, лайкал ли уже пользователь
        const likedReviews = JSON.parse(localStorage.getItem('likedReviews'));
        if (!likedReviews[userId]) likedReviews[userId] = [];
        
        if (likedReviews[userId].includes(reviewId)) {
            // Убираем лайк
            review.likes = Math.max(0, review.likes - 1);
            likedReviews[userId] = likedReviews[userId].filter(id => id !== reviewId);
        } else {
            // Ставим лайк
            review.likes++;
            likedReviews[userId].push(reviewId);
        }
        
        reviews[reviewIndex] = review;
        localStorage.setItem('reviews', JSON.stringify(reviews));
        localStorage.setItem('likedReviews', JSON.stringify(likedReviews));
        
        return { success: true, likes: review.likes };
    }

    updateAverageRating(targetId, targetType) {
        const reviews = this.getReviews({ targetId, targetType });
        
        if (reviews.length === 0) {
            return 0;
        }
        
        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = totalRating / reviews.length;
        
        // Сохраняем средний рейтинг
        const ratings = JSON.parse(localStorage.getItem('ratings'));
        if (!ratings[targetType]) ratings[targetType] = {};
        ratings[targetType][targetId] = {
            average: averageRating.toFixed(1),
            count: reviews.length,
            lastUpdated: new Date().toISOString()
        };
        
        localStorage.setItem('ratings', JSON.stringify(ratings));
        
        return averageRating;
    }

    getRating(targetId, targetType) {
        const ratings = JSON.parse(localStorage.getItem('ratings'));
        
        if (!ratings[targetType] || !ratings[targetType][targetId]) {
            return {
                average: 0,
                count: 0,
                distribution: {5: 0, 4: 0, 3: 0, 2: 0, 1: 0}
            };
        }
        
        const reviews = this.getReviews({ targetId, targetType });
        const distribution = {5: 0, 4: 0, 3: 0, 2: 0, 1: 0};
        
        reviews.forEach(review => {
            if (review.rating >= 1 && review.rating <= 5) {
                distribution[review.rating]++;
            }
        });
        
        return {
            ...ratings[targetType][targetId],
            distribution
        };
    }

    canUserReview(userId, targetId, targetType) {
        const reviews = this.getReviews();
        
        // Проверяем, оставлял ли пользователь уже отзыв
        const existingReview = reviews.find(r => 
            r.userId === userId && 
            r.targetId === targetId && 
            r.targetType === targetType
        );
        
        if (existingReview) {
            return { canReview: false, existingReview };
        }
        
        // Проверяем, делал ли пользователь заказ этого товара
        const userOrders = this.getUserOrders(userId);
        const hasOrder = userOrders.some(order => 
            order.items.some(item => item.id === targetId)
        );
        
        return { 
            canReview: hasOrder, 
            message: hasOrder ? '' : 'Чтобы оставить отзыв, нужно сначала заказать товар' 
        };
    }

    isReviewLiked(reviewId) {
        const user = this.getCurrentUser();
        if (!user) return false;
        
        const likedReviews = JSON.parse(localStorage.getItem('likedReviews'));
        return likedReviews[user.id] && likedReviews[user.id].includes(reviewId);
    }

    // ПОЛЬЗОВАТЕЛИ
    register(userData) {
        const users = this.getUsers();
        
        const existingUser = users.find(u => u.email === userData.email);
        if (existingUser) {
            return { success: false, message: 'Пользователь с таким email уже существует' };
        }

        const newUser = {
            id: Date.now(),
            ...userData,
            registrationDate: new Date().toISOString().split('T')[0],
            role: 'user',
            ordersCount: 0,
            favoritesCount: 0,
            rating: 0,
            avatar: null
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        this.setCurrentUser(newUser);

        return { success: true, user: newUser };
    }

    login(email, password) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            return { success: false, message: 'Неверный email или пароль' };
        }

        this.setCurrentUser(user);
        return { success: true, user };
    }

    logout() {
        localStorage.setItem('currentUser', JSON.stringify(null));
        return { success: true };
    }

    updateProfile(userId, updates) {
        const users = this.getUsers();
        const userIndex = users.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            return { success: false, message: 'Пользователь не найден' };
        }

        users[userIndex] = { ...users[userIndex], ...updates };
        localStorage.setItem('users', JSON.stringify(users));

        const currentUser = this.getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            this.setCurrentUser(users[userIndex]);
        }

        return { success: true, user: users[userIndex] };
    }

    getUserById(id) {
        const users = this.getUsers();
        return users.find(u => u.id === id);
    }

    getUsers() {
        return JSON.parse(localStorage.getItem('users')) || [];
    }

    getCurrentUser() {
        return JSON.parse(localStorage.getItem('currentUser'));
    }

    setCurrentUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    }

    // ЗАКАЗЫ
    createOrder(orderData) {
        const orders = this.getOrders();
        const newOrder = {
            id: `PS-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`,
            ...orderData,
            date: new Date().toISOString(),
            status: 'processing'
        };

        orders.push(newOrder);
        localStorage.setItem('orders', JSON.stringify(orders));

        if (orderData.userId) {
            const user = this.getUserById(orderData.userId);
            if (user) {
                this.updateProfile(user.id, { ordersCount: user.ordersCount + 1 });
            }
        }

        return { success: true, order: newOrder };
    }

    getUserOrders(userId) {
        const orders = this.getOrders();
        return orders.filter(order => order.userId === userId);
    }

    updateOrderStatus(orderId, status) {
        const orders = this.getOrders();
        const orderIndex = orders.findIndex(o => o.id === orderId);

        if (orderIndex === -1) {
            return { success: false, message: 'Заказ не найден' };
        }

        orders[orderIndex].status = status;
        localStorage.setItem('orders', JSON.stringify(orders));

        return { success: true, order: orders[orderIndex] };
    }

    getOrders() {
        return JSON.parse(localStorage.getItem('orders')) || [];
    }

    // ИЗБРАННОЕ
    addToFavorites(userId, item) {
        const favorites = JSON.parse(localStorage.getItem('favorites'));
        
        if (!favorites[userId]) {
            favorites[userId] = [];
        }

        const exists = favorites[userId].some(fav => 
            fav.id === item.id && fav.type === item.type
        );

        if (!exists) {
            favorites[userId].push(item);
            localStorage.setItem('favorites', JSON.stringify(favorites));

            const user = this.getUserById(userId);
            if (user) {
                this.updateProfile(user.id, { favoritesCount: user.favoritesCount + 1 });
            }

            return { success: true, message: 'Добавлено в избранное' };
        }

        return { success: false, message: 'Уже в избранном' };
    }

    removeFromFavorites(userId, itemId) {
        const favorites = JSON.parse(localStorage.getItem('favorites'));
        
        if (!favorites[userId]) {
            return { success: false, message: 'Избранное пусто' };
        }

        const initialLength = favorites[userId].length;
        favorites[userId] = favorites[userId].filter(item => item.id !== itemId);
        
        if (favorites[userId].length !== initialLength) {
            localStorage.setItem('favorites', JSON.stringify(favorites));

            const user = this.getUserById(userId);
            if (user) {
                this.updateProfile(user.id, { favoritesCount: Math.max(0, user.favoritesCount - 1) });
            }

            return { success: true, message: 'Удалено из избранном' };
        }

        return { success: false, message: 'Товар не найден в избранном' };
    }

    getUserFavorites(userId) {
        const favorites = JSON.parse(localStorage.getItem('favorites'));
        return favorites[userId] || [];
    }

    isInFavorites(userId, itemId) {
        const favorites = this.getUserFavorites(userId);
        return favorites.some(item => item.id === itemId);
    }

    // ТОВАРЫ
    getProducts() {
        return JSON.parse(localStorage.getItem('products')) || {};
    }

    getProduct(type, id) {
        const products = this.getProducts();
        const category = products[type];
        if (category) {
            return category.find(item => item.id === id);
        }
        return null;
    }
}

// Создаем глобальный экземпляр базы данных
const db = new Database();
window.db = db;