/**
 * GESTIÓN DE LISTA DE DESEOS (WISHLIST) - NEXUS AIRSOFT
 * Controla la persistencia de productos favoritos en localStorage,
 * la actualización reactiva de la interfaz de usuario (iconos de corazón)
 * y la renderización de la sección de deseos en lista-deseos.html.
 */

let wishlist = JSON.parse(localStorage.getItem('nexus_wishlist')) || [];

/**
 * Alterna un producto en la lista de deseos (lo agrega si no existe, o lo elimina si ya está presente).
 * @param {string} productId - ID del producto a alternar (ej: "prod-fusil-m4")
 */
function toggleWishlist(productId) {
    const index = wishlist.indexOf(productId);
    let added = false;
    
    if (index === -1) {
        
        wishlist.push(productId);
        showNotification('AGREGADO A LA LISTA DE DESEOS', 'favorite');
        added = true;
    } else {
        
        wishlist.splice(index, 1);
        showNotification('ELIMINADO DE LA LISTA DE DESEOS', 'heart_broken');
        added = false;
    }

    if (typeof window !== 'undefined' && window.event && window.event.currentTarget) {
        const btn = window.event.currentTarget;
        if (added) {
            btn.classList.add('is-active');
        } else {
            btn.classList.remove('is-active');
        }

        const mainHeart = btn.querySelector('.main-heart');
        if (mainHeart) {
            mainHeart.style.fontVariationSettings = `'FILL' ${added ? 1 : 0}`;
        }
    }

    saveWishlist();

    window.dispatchEvent(new CustomEvent('wishlistUpdated'));

    renderWishlist();
}

/**
 * Guarda el estado actual de la lista de deseos en el almacenamiento local del navegador (localStorage).
 */
function saveWishlist() {
    localStorage.setItem('nexus_wishlist', JSON.stringify(wishlist));
}

/**
 * Verifica si un producto específico se encuentra en la lista de deseos.
 * @param {string} productId - ID del producto
 * @returns {boolean} - True si está guardado en favoritos
 */
function isInWishlist(productId) {
    return wishlist.includes(productId);
}

/**
 * Renderiza dinámicamente las tarjetas de productos favoritos en la página lista-deseos.html.
 * Lee la base de datos de productos local (`data/productos.json`) para recuperar la información completa.
 */
async function renderWishlist() {
    const container = document.getElementById('wishlist-items');
    const summary = document.getElementById('wishlist-summary');
    const totalEl = document.getElementById('wishlist-total');
    
    if (!container) return; 

    if (wishlist.length === 0) {
        container.innerHTML = `
            <div class="col-span-full py-20 text-center text-outline uppercase tracking-widest text-xs border border-dashed border-outline-variant/20 italic">
                Analizando sensores... Tu lista de deseos está vacía.
            </div>
        `;
        if (summary) summary.classList.add('hidden');
        return;
    }

    try {
        const products = await window.fetchNexusProducts();
        const wishlistProducts = products.filter(p => wishlist.includes(p.id));
        container.innerHTML = '';
        let total = 0;

        wishlistProducts.forEach(product => {
            total += product.precio;
            const cardHTML = typeof createProductCard === 'function' ? createProductCard(product) : '';
            container.innerHTML += cardHTML;
        });

        if (totalEl) totalEl.innerText = `${total.toFixed(2)}€`;
        if (summary) summary.classList.remove('hidden');

        if (window.refreshScrollAnimations) {
            setTimeout(() => window.refreshScrollAnimations(), 50);
        }
    } catch (error) {
        console.error("Error renderizando lista de deseos:", error);
    }
}

/**
 * Pasa en lote todos los elementos de la lista de deseos al carrito de compras.
 */
async function addAllToCart() {
    try {
        const products = await window.fetchNexusProducts();
        const wishlistProducts = products.filter(p => wishlist.includes(p.id));
        if (wishlistProducts.length > 0 && typeof addMultipleToCart === 'function') {
            addMultipleToCart(wishlistProducts);
        }
    } catch (error) {
        console.error("Error al añadir todos al carrito:", error);
    }
}

window.addAllToCart = addAllToCart;

/**
 * Muestra una notificación emergente táctica (Toast) en la parte inferior de la pantalla.
 * @param {string} message - El texto descriptivo de la acción
 * @param {string} icon - Nombre del icono de Material Symbols Outlined
 */
function showNotification(message, icon) {
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-8 left-1/2 -translate-x-1/2 bg-surface-container-highest text-on-surface px-6 py-4 flex items-center gap-4 border border-primary/20 animate-slide-up z-[100] font-black font-headline text-xs tracking-widest';
    toast.innerHTML = `
        <span class="material-symbols-outlined text-secondary">${icon}</span>
        ${message}
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.5s';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

/**
 * Elimina uno o múltiples productos de la lista de deseos (usado al moverlos al carrito, por ejemplo).
 * @param {string|string[]} productIds - Un ID único o un array de IDs a eliminar
 */
function removeFromWishlist(productIds) {
    const ids = Array.isArray(productIds) ? productIds : [productIds];
    let changed = false;
    
    ids.forEach(id => {
        const index = wishlist.indexOf(id);
        if (index !== -1) {
            wishlist.splice(index, 1);
            changed = true;
        }
    });
    
    if (changed) {
        saveWishlist();
        window.dispatchEvent(new CustomEvent('wishlistUpdated'));
        renderWishlist();
    }
}

window.toggleWishlist = toggleWishlist;
window.isInWishlist = isInWishlist;
window.renderWishlist = renderWishlist;
window.removeFromWishlist = removeFromWishlist;

