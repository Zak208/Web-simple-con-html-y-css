/* assets/js/cart.js */

let cart = JSON.parse(localStorage.getItem('nexus_cart')) || [];

function saveCart() {
    localStorage.setItem('nexus_cart', JSON.stringify(cart));
    updateCartIcon();
}

function updateCartIcon() {
    const badge = document.getElementById('cart-count');
    if (badge) {
        if (cart.length > 0) {
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
}

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    
    // Feedback visual
    try {
        const btn = event?.currentTarget;
        if (btn) {
            const originalText = btn.innerHTML;
            btn.innerHTML = '<span class="material-symbols-outlined text-sm">check_circle</span>';
            btn.classList.add('bg-primary', 'text-on-primary');
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.classList.remove('bg-primary', 'text-on-primary');
            }, 2000);
        }
    } catch(e) {}
}

function addMultipleToCart(products) {
    products.forEach(product => {
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
    });
    saveCart();
    
    // Notificación única para carga masiva
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-8 left-1/2 -translate-x-1/2 bg-surface-container-highest text-on-surface px-6 py-4 flex items-center gap-4 border border-primary/20 animate-slide-up z-[200] font-black font-headline text-xs tracking-widest';
    toast.innerHTML = `<span class="material-symbols-outlined text-secondary">inventory_2</span> CARGA MASIVA COMPLETADA: ${products.length} UNIDADES`;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.5s';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    if (typeof renderCart === 'function') renderCart();
}

function updateQuantity(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.quantity = Math.max(1, delta);
        saveCart();
        if (typeof renderCart === 'function') renderCart();
    }
}

function clearCart() {
    cart = [];
    saveCart();
    if (typeof renderCart === 'function') renderCart();
}

// Función global para renderizar (usada en carrito.html)
function renderCart() {
    const container = document.getElementById('cart-items');
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');
    
    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="py-20 text-center bg-surface-container-low border border-dashed border-outline-variant/20">
                <span class="material-symbols-outlined text-outline/30 text-6xl mb-4">shopping_cart_off</span>
                <p class="text-outline uppercase tracking-widest text-xs font-bold">Tu arsenal de combate está vacío...</p>
                <a href="catalogo.html" class="inline-block mt-6 bg-on-surface text-surface px-8 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-primary transition-colors">Volver a la Armería</a>
            </div>`;
        if (subtotalEl) subtotalEl.textContent = '0.00€';
        if (totalEl) totalEl.textContent = '0.00€';
        return;
    }

    let html = '';
    let total = 0;

    cart.forEach(item => {
        total += item.precio * item.quantity;
        html += `
            <div class="flex flex-col sm:flex-row items-center gap-8 p-8 bg-surface-container-low border border-outline-variant/10 group hover:border-primary/30 transition-all">
                <div class="w-32 h-32 bg-surface-container-high overflow-hidden shrink-0">
                    <img src="${item.imagen}" class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" alt="${item.nombre}">
                </div>
                <div class="flex-grow text-center sm:text-left">
                    <span class="text-[10px] text-primary font-black uppercase tracking-widest mb-1 block">${item.categoria}</span>
                    <h3 class="font-headline font-black text-xl uppercase tracking-tight text-on-surface">${item.nombre}</h3>
                    <p class="text-secondary font-black mt-2 font-headline">${item.precio.toFixed(2)}€ / unidad</p>
                </div>
                <div class="flex flex-col items-center gap-3">
                    <div class="flex items-center bg-surface-container-highest border border-outline-variant/20">
                        <button onclick="updateQuantity('${item.id}', ${item.quantity - 1})" class="w-10 h-10 flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors">-</button>
                        <span class="w-12 text-center font-mono font-bold text-sm text-on-surface">${item.quantity}</span>
                        <button onclick="updateQuantity('${item.id}', ${item.quantity + 1})" class="w-10 h-10 flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors">+</button>
                    </div>
                    <button onclick="removeFromCart('${item.id}')" class="flex items-center gap-2 text-[10px] text-outline hover:text-error uppercase tracking-widest font-black transition-all group/del">
                        <span class="material-symbols-outlined text-sm group-hover/del:scale-110 transition-transform">delete</span>
                        ELIMINAR
                    </button>
                </div>
                <div class="text-right min-w-[100px]">
                    <p class="text-[10px] text-outline uppercase tracking-widest mb-1">Subtotal</p>
                    <p class="font-headline font-black text-xl text-on-surface">${(item.precio * item.quantity).toFixed(2)}€</p>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    if (subtotalEl) subtotalEl.textContent = `${total.toFixed(2)}€`;
    if (totalEl) totalEl.textContent = `${total.toFixed(2)}€`;
}

function confirmarPedido() {
    if (cart.length === 0) return;

    // Crear modal de confirmación dinámico
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-[200] flex items-center justify-center p-6';
    modal.innerHTML = `
        <div class="absolute inset-0 bg-background/90 backdrop-blur-xl scale-in"></div>
        <div class="relative bg-surface-container-high border border-primary/20 p-12 max-w-lg w-full text-center shadow-2xl flex flex-col items-center gap-8 animate-slide-up">
            <div class="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                <span class="material-symbols-outlined text-primary text-6xl animate-pulse">verified_user</span>
            </div>
            <div class="space-y-4">
                <h2 class="font-headline text-4xl font-black text-on-surface tracking-tighter uppercase leading-none">MISIÓN CONFIRMADA</h2>
                <p class="text-on-surface-variant text-sm font-body leading-relaxed">Tu equipo ha sido reservado. El cuartel general está procesando el envío a tu zona de despliegue.</p>
            </div>
            <div class="w-full h-px bg-outline-variant/20"></div>
            <div class="flex flex-col w-full gap-4">
                <button onclick="window.location.href='perfil.html#order-history'" class="w-full bg-primary text-on-primary py-4 font-headline font-black uppercase tracking-widest hover:brightness-110 transition-all">Ver Estado de Misión</button>
                <button onclick="this.closest('.fixed').remove()" class="text-outline hover:text-on-surface text-[10px] font-black uppercase tracking-widest transition-colors">Cerrar Informe</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Vaciar carrito
    cart = [];
    localStorage.removeItem('nexus_cart');
    updateCartIcon();
    if (typeof renderCart === 'function') renderCart();
}

window.addEventListener('DOMContentLoaded', updateCartIcon);
