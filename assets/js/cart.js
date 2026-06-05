

/**
 * SISTEMA DE COMPRAS Y GESTIÓN DEL CARRITO - NEXUS AIRSOFT
 * Gestiona el estado de los artículos a adquirir en localStorage, la actualización reactiva
 * del badge de unidades de la barra de navegación, la animación de confirmación táctica en los
 * botones de compra y la renderización en tiempo real de la página de visualización del carro.
 */

let cart = JSON.parse(localStorage.getItem('nexus_cart')) || [];

/**
 * Guarda los cambios realizados en el carrito de compras dentro de localStorage y refresca la barra de navegación.
 */
function saveCart() {
    localStorage.setItem('nexus_cart', JSON.stringify(cart));
    updateCartIcon();
}

/**
 * Actualiza el contador de artículos (badge) en el icono del Navbar principal con animación de pulso digital.
 */
function updateCartIcon() {
    const badge = document.getElementById('cart-count-badge') || document.getElementById('cart-count');
    if (badge) {
        if (cart.length > 0) {
            badge.classList.remove('hidden');

            badge.classList.add('scale-150');
            setTimeout(() => {
                badge.classList.remove('scale-150');
            }, 300);
        } else {
            badge.classList.add('hidden');
        }
    }
}

/**
 * Añade un producto al carrito de compras utilizando su ID.
 * Busca la información en el manifiesto global.
 * @param {string} id - ID único del producto
 */
async function addToCartById(id) {
    try {
        const products = await window.fetchNexusProducts();
        const p = products.find(x => x.id === id);
        if (p) {
            addToCart(p);
        }
    } catch (e) {
        console.error("Error obteniendo producto para carrito:", e);
    }
}

/**
 * Añade un producto al carrito de compras.
 * Si ya existe incrementa su cantidad, de lo contrario añade un nuevo objeto.
 * Opcionalmente elimina el artículo de la lista de deseos si estaba guardado allí.
 * Muestra animación de validación militar temporal en el botón de compra presionado.
 * @param {Object} product - Objeto con los datos del producto
 */
function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();

    if (typeof window.removeFromWishlist === 'function') {
        window.removeFromWishlist(product.id);
    }

    try {
        let btn = null;
        if (typeof window !== 'undefined' && window.event) {
            const el = window.event.target;
            if (el) btn = el.closest('button');
        }
        
        if (btn) {
            const originalHTML = btn.innerHTML;
            const isMainDeployBtn = btn.classList.contains('tactical-btn-deploy');
            
            btn.classList.add('pointer-events-none'); 
            
            if (isMainDeployBtn) {
                
                btn.innerHTML = `<span class="material-symbols-outlined text-lg animate-pulse">check_circle</span> REGISTRADO EN ARMERÍA`;
                btn.style.backgroundColor = 'rgba(194, 202, 175, 0.2)';
                btn.style.borderColor = '#c2caaf';
                btn.style.color = '#c2caaf';
                btn.classList.add('shadow-[0_0_20px_rgba(194,202,175,0.4)]');
            } else {
                
                btn.innerHTML = `<span class="material-symbols-outlined text-sm">check</span>`;
                btn.style.backgroundColor = 'rgba(194, 202, 175, 0.2)';
                btn.style.borderColor = '#c2caaf';
                btn.style.color = '#c2caaf';
            }

            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.style.backgroundColor = '';
                btn.style.borderColor = '';
                btn.style.color = '';
                btn.classList.remove('pointer-events-none', 'shadow-[0_0_20px_rgba(194,202,175,0.4)]');
            }, 2000);
        }
    } catch(e) {
        console.error("Error en feedback visual de carrito:", e);
    }
}

/**
 * Agrega múltiples productos al carrito a la vez (usado en la migración en lote desde la lista de deseos).
 * @param {Object[]} products - Array de productos a agregar
 */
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

    if (typeof window.removeFromWishlist === 'function') {
        window.removeFromWishlist(products.map(p => p.id));
    }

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

/**
 * Elimina completamente un producto del carrito utilizando su ID.
 * @param {string} id - ID único del producto
 */
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    if (typeof renderCart === 'function') renderCart();
}

/**
 * Actualiza la cantidad de unidades solicitadas de un producto.
 * Si las unidades caen a 0 o menor, elimina el elemento por completo.
 * @param {string} id - ID único del producto
 * @param {number} delta - El nuevo valor numérico final de la cantidad
 */
function updateQuantity(id, delta) {
    if (delta <= 0) {
        removeFromCart(id);
        return;
    }
    const item = cart.find(i => i.id === id);
    if (item) {
        item.quantity = delta;
        saveCart();
        if (typeof renderCart === 'function') renderCart();
    }
}

/**
 * Renderiza la lista detallada del carrito con sumas totales en carrito.html.
 */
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
                <!-- Zona Multimedia de Imagen -->
                <div class="w-32 h-32 bg-surface-container-high overflow-hidden shrink-0">
                    <img src="${item.imagen}" class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" alt="${item.nombre}">
                </div>
                <!-- Metadatos del Producto -->
                <div class="flex-grow text-center sm:text-left">
                    <span class="text-[10px] text-primary font-black uppercase tracking-widest mb-1 block">${item.categoria}</span>
                    <h3 class="font-headline font-black text-xl uppercase tracking-tight text-on-surface">${item.nombre}</h3>
                    <p class="text-secondary font-black mt-2 font-headline">${formatCurrency(item.precio)} / unidad</p>
                </div>
                <!-- Selectores de Cantidad Reactivos -->
                <div class="flex flex-col items-center gap-3">
                    <div class="flex items-center bg-surface-container-highest border border-outline-variant/20">
                        <button onclick="updateQuantity('${item.id}', ${item.quantity - 1})" class="w-10 h-10 flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors">-</button>
                        <span class="w-12 text-center font-mono font-bold text-sm text-on-surface">${item.quantity}</span>
                        <button onclick="updateQuantity('${item.id}', ${item.quantity + 1})" class="w-10 h-10 flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors">+</button>
                    </div>
                    <!-- Botón de Remoción Directa -->
                    <button onclick="removeFromCart('${item.id}')" class="flex items-center gap-2 text-[10px] text-outline hover:text-error uppercase tracking-widest font-black transition-all group/del">
                        <span class="material-symbols-outlined text-sm group-hover/del:scale-110 transition-transform">delete</span>
                        ELIMINAR
                    </button>
                </div>
                <!-- Subtotal de Fila -->
                <div class="text-right min-w-[100px]">
                    <p class="text-[10px] text-outline uppercase tracking-widest mb-1">Subtotal</p>
                    <p class="font-headline font-black text-xl text-on-surface">${formatCurrency(item.precio * item.quantity)}</p>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    if (subtotalEl) subtotalEl.textContent = formatCurrency(total);
    if (totalEl) totalEl.textContent = formatCurrency(total);
}

/**
 * Inicia la pasarela de confirmación de pedido final.
 */
function confirmarPedido() {
    if (cart.length === 0) return;
    window.location.href = 'pasarela.html';
}

window.addEventListener('DOMContentLoaded', updateCartIcon);
