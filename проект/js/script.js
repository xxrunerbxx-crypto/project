// Управление шагами заказа
let currentStep = 1;

// Создаем систему уведомлений
class NotificationSystem {
    constructor() {
        this.createNotificationContainer();
    }
    
    createNotificationContainer() {
        const container = document.createElement('div');
        container.id = 'notification-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        document.body.appendChild(container);
    }
    
    show(message, type = 'error') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
        `;
        
        notification.style.cssText = `
            background: ${type === 'error' ? '#ffebee' : '#e8f5e9'};
            border: 2px solid ${type === 'error' ? '#f44336' : '#4caf50'};
            border-left: 5px solid ${type === 'error' ? '#f44336' : '#4caf50'};
            color: ${type === 'error' ? '#c62828' : '#2e7d32'};
            padding: 15px 20px;
            border-radius: 8px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            min-width: 300px;
            max-width: 400px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideInRight 0.3s ease-out;
            transform: translateX(100%);
            opacity: 0;
        `;
        
        const container = document.getElementById('notification-container');
        container.appendChild(notification);
        
        // Анимация появления
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
            notification.style.opacity = '1';
        }, 10);
        
        // Кнопка закрытия
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.onclick = () => this.remove(notification);
        
        // Автоматическое закрытие через 5 секунд
        setTimeout(() => this.remove(notification), 5000);
    }
    
    remove(notification) {
        notification.style.transform = 'translateX(100%)';
        notification.style.opacity = '0';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }
}

// Инициализация системы уведомлений
const notifications = new NotificationSystem();

// Добавляем CSS для анимации
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .notification-close {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: inherit;
        opacity: 0.7;
        transition: opacity 0.3s;
        padding: 0;
        margin-left: 15px;
    }
    
    .notification-close:hover {
        opacity: 1;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .notification-content i {
        font-size: 20px;
    }
`;
document.head.appendChild(style);

function showStep(step) {
    // Скрыть все шаги
    document.querySelectorAll('.step-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Показать нужный шаг
    const stepSection = document.getElementById(`step-${step}`);
    if (stepSection) {
        stepSection.classList.add('active');
    }
    
    // Обновить прогресс
    document.querySelectorAll('.step').forEach(s => {
        s.classList.remove('active');
        if (parseInt(s.dataset.step) <= step) {
            s.classList.add('active');
        }
    });
    
    // Обновить текущий шаг
    currentStep = step;
    
    // Обновить итоговую цену
    updateTotalPrice();
    
    // Прокрутить к верху
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function nextStep(step) {
    // Валидация текущего шага
    if (!validateStep(currentStep)) {
        return;
    }
    
    showStep(step);
    saveCurrentState();
}

function prevStep(step) {
    showStep(step);
}

function validateStep(step) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    switch(step) {
        case 1:
            // Проверяем, есть ли рамка в корзине
            const hasFrameInCart = cart.some(item => item.type === 'frame');
            if (!hasFrameInCart) {
                notifications.show('Пожалуйста, выберите рамку', 'error');
                return false;
            }
            return true;
            
        case 2:
            // Проверяем, есть ли автомобиль в корзине
            const hasCarInCart = cart.some(item => item.type === 'car');
            if (!hasCarInCart) {
                notifications.show('Пожалуйста, выберите автомобиль', 'error');
                return false;
            }
            return true;
            
        case 5:
            const form = document.getElementById('delivery-form');
            if (!form.checkValidity()) {
                // Находим первое невалидное поле
                const invalidField = form.querySelector(':invalid');
                if (invalidField) {
                    invalidField.focus();
                    const fieldName = invalidField.previousElementSibling?.textContent || 'поле';
                    notifications.show(`Пожалуйста, заполните корректно: ${fieldName}`, 'error');
                } else {
                    notifications.show('Пожалуйста, заполните все обязательные поля', 'error');
                }
                return false;
            }
            return true;
            
        default:
            return true;
    }
}

// Сохранение состояния
function saveCurrentState() {
    const state = {
        step: currentStep,
        frame: getSelectedFrame(),
        car: getSelectedCar(),
        extras: getSelectedExtras(),
        wishes: document.getElementById('wishesText')?.value || '',
        deliveryData: getDeliveryData()
    };
    
    localStorage.setItem('orderState', JSON.stringify(state));
}

// Загрузка состояния
function loadState() {
    const savedState = localStorage.getItem('orderState');
    if (savedState) {
        const state = JSON.parse(savedState);
        
        // Восстанавливаем шаг
        if (state.step) {
            showStep(state.step);
        }
    }
}

// Вспомогательные функции
function getSelectedFrame() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const frameItem = cart.find(item => item.type === 'frame');
    return frameItem || null;
}

function getSelectedCar() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const carItem = cart.find(item => item.type === 'car');
    return carItem || null;
}

function getSelectedExtras() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    return cart.filter(item => item.type === 'extra');
}

function getDeliveryData() {
    return {
        name: document.getElementById('name')?.value || '',
        email: document.getElementById('email')?.value || '',
        phone: document.getElementById('phone')?.value || '',
        address: document.getElementById('address')?.value || '',
        comments: document.getElementById('comments')?.value || ''
    };
}

// Обновление итоговой цены
function updateTotalPrice() {
    let total = 0;
    
    // Получаем данные из корзины
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Суммируем все товары в корзине
    cart.forEach(item => {
        total += parseFloat(item.price) * item.quantity;
    });
    
    // Обновляем на странице
    document.querySelectorAll('#total-price, #final-price').forEach(el => {
        if (el) el.textContent = total.toFixed(2);
    });
    
    // Обновляем сводку заказа
    updateOrderSummary();
}

function updateOrderSummary() {
    const summary = document.getElementById('order-summary');
    if (!summary) return;
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    let html = '<ul style="list-style: none; padding: 0;">';
    
    cart.forEach(item => {
        html += `
            <li style="padding: 5px 0; border-bottom: 1px solid #eee; display: flex; justify-content: space-between;">
                <span>${item.name} (${item.quantity} шт.)</span>
                <span>${(parseFloat(item.price) * item.quantity).toFixed(2)} ₽</span>
            </li>
        `;
    });
    
    html += '</ul>';
    summary.innerHTML = html;
}

// Оформление заказа
document.addEventListener('DOMContentLoaded', function() {
    const deliveryForm = document.getElementById('delivery-form');
    if (deliveryForm) {
        deliveryForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (validateStep(5)) {
                const cart = JSON.parse(localStorage.getItem('cart')) || [];
                if (cart.length === 0) {
                    notifications.show('Корзина пуста! Добавьте товары', 'error');
                    return;
                }
                
                // Собираем данные заказа
                const order = {
                    id: Date.now(),
                    date: new Date().toLocaleString('ru-RU'),
                    items: cart,
                    wishes: document.getElementById('wishesText').value,
                    delivery: getDeliveryData(),
                    total: document.getElementById('final-price').textContent,
                    status: 'В обработке'
                };
                
                // Сохраняем заказ
                saveOrder(order);
                
                // Показываем уведомление об успехе
                notifications.show(`Заказ успешно оформлен! Номер вашего заказа: ${order.id}`, 'success');
                
                // Очищаем корзину и состояние через 2 секунды
                setTimeout(() => {
                    cart.clearCart();
                    localStorage.removeItem('orderState');
                    localStorage.removeItem('uploadedPhoto');
                    
                    // Перенаправляем на страницу заказов через 3 секунды
                    setTimeout(() => {
                        window.location.href = 'orders.html';
                    }, 1000);
                }, 2000);
            }
        });
    }
    
    // Загрузка состояния при загрузке страницы
    loadState();
    
    // Обновление цены при изменениях
    document.addEventListener('change', updateTotalPrice);
    document.addEventListener('click', updateTotalPrice);
    
    // Инициализируем обновление цены
    updateTotalPrice();
});

// Сохранение заказа
function saveOrder(order) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
}

// Глобальные функции для кнопок
window.nextStep = nextStep;
window.prevStep = prevStep;