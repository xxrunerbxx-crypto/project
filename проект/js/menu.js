// Анимация меню
document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.querySelector('.menu-toggle');
    const menuIcon = document.querySelector('.menu-icon');
    
    menuToggle.addEventListener('mouseenter', function() {
        menuIcon.style.transform = 'scale(1.1)';
    });
    
    menuToggle.addEventListener('mouseleave', function() {
        menuIcon.style.transform = 'scale(1)';
    });
    
    // Обновление количества товаров в меню
    updateCartCount();
});

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    document.getElementById('cart-count').textContent = cartCount;
    document.getElementById('cart-dropdown-count').textContent = cartCount;
}