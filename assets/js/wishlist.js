/**
 * Wishlist management for NEXUS AIRSOFT
 * Handles persistence via localStorage and UI updates
 */

let wishlist = JSON.parse(localStorage.getItem('nexus_wishlist')) || [];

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
    
    // Feedback visual inmediato en el botón clicado si existe
    if (event && event.currentTarget) {
        const icon = event.currentTarget.querySelector('.material-symbols-outlined');
        if (icon) {
            icon.style.fontVariationSettings = `'FILL' ${added ? 1 : 0}`;
        }
    }

    saveWishlist();
    window.dispatchEvent(new CustomEvent('wishlistUpdated'));
    renderWishlist();
}

function saveWishlist() {
    localStorage.setItem('nexus_wishlist', JSON.stringify(wishlist));
}

function isInWishlist(productId) {
    return wishlist.includes(productId);
}

function renderWishlist() {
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

    fetch('data/productos.json')
        .then(response => response.json())
        .then(products => {
            const wishlistProducts = products.filter(p => wishlist.includes(p.id));
            container.innerHTML = '';
            let total = 0;
            
            wishlistProducts.forEach(product => {
                total += product.precio;
                const cardHTML = createProductCard(product);
                container.innerHTML += cardHTML;
            });

            if (totalEl) totalEl.innerText = `${total.toFixed(2)}€`;
            if (summary) summary.classList.remove('hidden');
        });
}

function addAllToCart() {
    fetch('data/productos.json')
        .then(response => response.json())
        .then(products => {
            const wishlistProducts = products.filter(p => wishlist.includes(p.id));
            if (wishlistProducts.length > 0 && typeof addMultipleToCart === 'function') {
                addMultipleToCart(wishlistProducts);
            }
        });
}

window.addAllToCart = addAllToCart;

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

// Global expose
window.toggleWishlist = toggleWishlist;
window.isInWishlist = isInWishlist;
window.renderWishlist = renderWishlist;
