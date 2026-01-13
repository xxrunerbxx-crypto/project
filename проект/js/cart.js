// Управление корзиной
class Cart {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.init();
    }
    
    init() {
        this.renderCart();
        this.updateCartCount();
        this.setupEventListeners();
    }
    
    addItem(item) {
        // Проверяем, есть ли уже такой товар в корзине
        const existingItemIndex = this.cart.findIndex(i => 
            i.type === item.type && 
            i.id === item.id
        );
        
        if (existingItemIndex > -1) {
            // Если товар уже есть, обновляем его
            this.cart[existingItemIndex].quantity += 1;
        } else {
            // Добавляем новый товар
            item.quantity = 1;
            this.cart.push(item);
        }
        
        this.saveCart();
        this.renderCart();
        this.updateCartCount();
        
        // Показываем уведомление
        this.showNotification(`"${item.name}" добавлен в корзину!`, 'success');
        
        // Автоматически помечаем выбранный товар
        this.markSelectedItem(item.type, item.id);
    }
    
    removeItem(index) {
        const itemName = this.cart[index].name;
        this.cart.splice(index, 1);
        this.saveCart();
        this.renderCart();
        this.updateCartCount();
        this.showNotification(`"${itemName}" удален из корзины`, 'error');
    }
    
    updateQuantity(index, quantity) {
        if (quantity < 1) {
            this.removeItem(index);
            return;
        }
        
        this.cart[index].quantity = quantity;
        this.saveCart();
        this.renderCart();
        this.updateCartCount();
    }
    
    clearCart() {
        this.cart = [];
        this.saveCart();
        this.renderCart();
        this.updateCartCount();
        this.showNotification('Корзина очищена', 'error');
    }
    
    getTotal() {
        return this.cart.reduce((total, item) => 
            total + (parseFloat(item.price) * item.quantity), 0
        );
    }
    
    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }
    
    renderCart() {
        const cartItems = document.getElementById('cartItems');
        const cartTotalPrice = document.getElementById('cart-total-price');
        
        if (!cartItems) return;
        
        if (this.cart.length === 0) {
            cartItems.innerHTML = '<p class="empty-cart" style="text-align: center; color: #999; padding: 2rem;">Корзина пуста</p>';
            if (cartTotalPrice) cartTotalPrice.textContent = '0';
            return;
        }
        
        cartItems.innerHTML = this.cart.map((item, index) => `
            <div class="cart-item" style="display: flex; justify-content: space-between; align-items: center; padding: 1rem 0; border-bottom: 1px solid #eee;">
                <div class="cart-item-info">
                    <h4 style="margin: 0 0 5px 0;">${item.name}</h4>
                    <p style="margin: 0; color: #666; font-size: 0.9rem;">${item.description}</p>
                </div>
                <div class="cart-item-controls" style="display: flex; align-items: center; gap: 15px;">
                    <div class="quantity-controls" style="display: flex; align-items: center; gap: 5px;">
                        <button onclick="cart.updateQuantity(${index}, ${item.quantity - 1})" style="width: 30px; height: 30px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 4px;">-</button>
                        <span style="min-width: 30px; text-align: center;">${item.quantity}</span>
                        <button onclick="cart.updateQuantity(${index}, ${item.quantity + 1})" style="width: 30px; height: 30px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 4px;">+</button>
                    </div>
                    <p class="cart-item-price" style="font-weight: bold; color: #FF6B6B; min-width: 80px; text-align: right;">
                        ${(parseFloat(item.price) * item.quantity).toFixed(2)} ₽
                    </p>
                    <button class="remove-item" onclick="cart.removeItem(${index})" style="background: none; border: none; color: #999; cursor: pointer; font-size: 1.2rem; padding: 5px;">×</button>
                </div>
            </div>
        `).join('');
        
        if (cartTotalPrice) {
            cartTotalPrice.textContent = this.getTotal().toFixed(2);
        }
    }
    
    updateCartCount() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        
        document.querySelectorAll('#cart-count, #cart-dropdown-count').forEach(el => {
            el.textContent = totalItems;
        });
        
        // Обновляем итоговую цену на главной странице
        if (typeof updateTotalPrice === 'function') {
            updateTotalPrice();
        }
    }
    
    showNotification(message, type = 'success') {
        // Используем общую систему уведомлений
        if (window.notifications) {
            window.notifications.show(message, type);
        }
    }
    
    markSelectedItem(type, id) {
        // Находим кнопку выбранного товара и меняем её состояние
        const buttons = document.querySelectorAll(`.select-btn[data-type="${type}"]`);
        buttons.forEach(button => {
            const item = button.closest(`[data-${type}]`);
            if (item && item.dataset[type] === id) {
                button.classList.add('selected');
                button.innerHTML = '<i class="fas fa-check"></i> Выбрано';
                button.style.background = '#4CAF50';
            } else {
                button.classList.remove('selected');
                button.innerHTML = 'Выбрать';
                button.style.background = '#4ECDC4';
            }
        });
    }
    
    setupEventListeners() {
        // Кнопки выбора товаров
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('select-btn')) {
                const button = e.target;
                const type = button.dataset.type;
                const itemElement = button.closest(`.${type}-item, .frame-item, .car-item, .premade-item`);
                
                if (!itemElement) return;
                
                let item = {
                    type: type,
                    id: itemElement.dataset[type] || itemElement.dataset.frame || itemElement.dataset.car || Date.now(),
                    name: itemElement.querySelector('h3')?.textContent || 'Товар',
                    description: itemElement.querySelector('p:not(.price)')?.textContent || 'Описание',
                    price: itemElement.dataset.price || '0',
                    image: itemElement.querySelector('img')?.src || ''
                };
                
                this.addItem(item);
            }
        });
        
        // Чекбоксы дополнительных опций
        document.addEventListener('change', (e) => {
            if (e.target.name === 'extras') {
                const checkbox = e.target;
                const extraItem = checkbox.closest('.extra-item');
                const isChecked = checkbox.checked;
                
                const item = {
                    type: 'extra',
                    id: extraItem.dataset.extra,
                    name: extraItem.querySelector('h3').textContent,
                    description: extraItem.querySelector('p:not(.price)').textContent,
                    price: isChecked ? extraItem.dataset.price : `-${extraItem.dataset.price}`,
                    quantity: 1
                };
                
                if (isChecked) {
                    this.addItem(item);
                } else {
                    // Находим и удаляем этот товар
                    const index = this.cart.findIndex(i => 
                        i.type === 'extra' && i.id === item.id
                    );
                    if (index > -1) {
                        this.removeItem(index);
                    }
                }
            }
        });
    }
}

// Инициализация корзины
const cart = new Cart();

// Делаем корзину доступной глобально
window.cart = cart;