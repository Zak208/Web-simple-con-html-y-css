

/**
 * MOTOR DE PRODUCTOS Y VISTAS DINÁMICAS - NEXUS AIRSOFT
 * Este archivo centraliza el acceso a la base de datos de productos (data/productos.json)
 * y gestiona de manera dinámica la renderización de las tres vistas clave de la tienda:
 * 1. Sección de NOVEDADES y carrusel de OFERTAS en la página de inicio (index.html).
 * 2. Grilla de productos filtrable con animaciones de entrada/salida en el CATÁLOGO (catalogo.html).
 * 3. Galería interactiva, tabla de especificaciones y reportes de campo en DETALLES (producto.html).
 */

/**
 * Obtiene la lista completa de productos llamando a la función global.
 * @returns {Promise<Object[]>} - Array conteniendo la información de todos los productos.
 */
async function fetchProducts() {
    if (typeof window.fetchNexusProducts === 'function') {
        return await window.fetchNexusProducts();
    }
    console.error("fetchNexusProducts global function not found.");
    return [];
}

/**
 * Genera el marcado HTML para una tarjeta de producto estándar (Card) con características HUD.
 * @param {Object} p - Datos de un producto único.
 * @returns {string} - Cadena de marcado HTML para inyectar.
 */
function createProductCard(p) {
    const hasDiscount = p.rebaja && p.rebaja !== "0%";
    const isWished = typeof isInWishlist === 'function' ? isInWishlist(p.id) : false;

    return `
        <div class="product-card group flex flex-col h-full relative p-6 tactical-bracket reveal-3d tilt-3d perspective-container" data-product-id="${p.id}">
            <div class="holographic-overlay"></div>
            
            <!-- Zona Multimedia del Producto -->
            <div class="product-card__image-container relative aspect-square mb-6 overflow-hidden bg-transparent cursor-pointer group/img z-depth-1" onclick="window.location.href='producto.html?id=${p.id}'">
                <img alt="${p.nombre}" class="w-full h-full object-contain transition-transform duration-700 group-hover/img:scale-110 grayscale group-hover/img:grayscale-0" src="${p.imagen}">
                
                ${hasDiscount ? `<div class="absolute top-2 left-2 bg-tertiary text-on-tertiary text-[8px] font-black px-2 py-1 uppercase tracking-widest z-10 shadow-xl glitch-hover z-depth-2">OFERTA: -${p.rebaja}</div>` : ''}
                
                <!-- Superposición de Línea de Escáner HUD al Hover -->
                <div class="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none scanline-effect"></div>
                
                <!-- Botón de Lista de Deseos Rápida -->
                <button onclick="event.stopPropagation(); toggleWishlist('${p.id}')" class="absolute top-3 right-3 w-10 h-10 bg-black/40 backdrop-blur-xl border border-white/5 flex items-center justify-center text-on-surface hover:bg-error/20 hover:text-error transition-all z-20 wishlist-btn ${isWished ? 'is-active' : ''} z-depth-3" data-id="${p.id}">
                    <span class="main-heart material-symbols-outlined text-lg transition-all" style="font-variation-settings: 'FILL' ${isWished ? 1 : 0}">favorite</span>
                    <span class="broken-heart material-symbols-outlined text-lg">heart_broken</span>
                </button>
            </div>

            <!-- Área de Información del Producto (Metadata) -->
            <div class="product-card__content flex flex-col flex-grow z-depth-1">
                <div class="flex justify-between items-center mb-2">
                    <span class="text-[8px] font-black text-secondary uppercase tracking-[0.2em] font-label">${p.categoria}</span>
                    <span class="text-[7px] font-black text-outline uppercase tracking-widest font-body opacity-50">${p.id.split('-').pop()}</span>
                </div>
                
                <h3 class="product-card__title font-headline font-bold text-on-surface text-sm uppercase leading-tight mb-4 group-hover:text-primary transition-colors cursor-pointer" onclick="window.location.href='producto.html?id=${p.id}'">
                    ${p.nombre}
                </h3>
                
                <div class="product-card__actions mt-auto pt-4 border-t border-outline-variant/10 flex items-center justify-between">
                    <div class="flex flex-col">
                        ${hasDiscount ? `<span class="text-[8px] text-outline line-through mb-0.5">${formatCurrency(p.precio_original)}</span>` : ''}
                        <span class="text-lg font-black text-primary font-headline tracking-tighter">${formatCurrency(p.precio)}</span>
                    </div>
                    
                    <!-- Botón de Adición Directa al Carrito -->
                    <button onclick="addToCartById('${p.id}')" class="w-10 h-10 bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-on-primary flex items-center justify-center transition-all group/cart z-depth-2">
                        <span class="material-symbols-outlined text-lg transition-transform group-hover/cart:scale-110">shopping_cart</span>
                    </button>
                </div>
            </div>

            <!-- Esquinas y Brackets HUD del Punto de Mira al Hover -->
            <div class="target-hud absolute inset-0 pointer-events-none opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 z-10">
                <div class="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-primary/40 top-left"></div>
                <div class="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-primary/40 top-right"></div>
                <div class="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-primary/40 bottom-left"></div>
                <div class="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-primary/40 bottom-right"></div>
            </div>
            
            <!-- Línea de Acento Técnico del Borde Inferior -->
            <div class="absolute -bottom-px left-0 w-0 group-hover:w-full h-[1px] bg-primary transition-all duration-500 shadow-[0_0_10px_rgba(194,202,175,0.5)]"></div>
        </div>
    `;
}

/**
 * Carga e inyecta las últimas novedades de productos en el index.html.
 */
async function loadArrivals() {
    const container = document.getElementById('arrivals-container');
    if (!container) return;
    const products = await fetchProducts();
    
    const latest = products.slice(-8).reverse();
    container.innerHTML = latest.map(p => createProductCard(p)).join('');
    
    if (window.refreshScrollAnimations) window.refreshScrollAnimations();
}

let currentOfferIdx = 0;
let offers = [];

/**
 * Inicializa y configura el slider de ofertas destacadas por temporada.
 */
async function initSeasonDeals() {
    const products = await fetchProducts();
    
    offers = products.filter(p => p.rebaja && p.rebaja !== "0%");
    if (offers.length === 0) return;
    
    renderOffer();
    
    setInterval(() => {
        currentOfferIdx = (currentOfferIdx + 1) % offers.length;
        renderOffer();
    }, 5000);
}

/**
 * Renderiza el producto en oferta activo en el carrusel de temporada.
 */
function renderOffer() {
    const container = document.getElementById('season-offers-container');
    const panel = document.getElementById('offer-details-panel');
    const dots = document.getElementById('offer-dots');
    if (!container || !panel) return;

    const p = offers[currentOfferIdx];

    container.innerHTML = `
        <div class="w-full h-full bg-surface-container-low flex items-center justify-center p-8 scanline-reveal">
            <img src="${p.imagen}" 
                 class="w-full h-full object-contain" 
                 alt="${p.nombre}"
                 onerror="this.src='https://placehold.co/600x400/1a1c18/c2caaf?text=SIN+IMAGEN+TACTICA'">
        </div>
        <div class="absolute top-8 left-8 bg-tertiary text-on-tertiary font-black text-xs px-4 py-2 uppercase tracking-widest shadow-xl animate-bounce">-${p.rebaja} OFERTA</div>
    `;

    panel.innerHTML = `
        <div class="reveal-tactical flex flex-col h-full">
            <span class="text-primary font-black text-[10px] uppercase tracking-[0.3em] mb-2 block">${p.categoria}</span>
            <h3 class="font-headline text-3xl md:text-5xl font-black text-on-surface mb-6 leading-none tracking-tighter uppercase line-clamp-2 min-h-[2.4em] md:min-h-[2em]">${p.nombre}</h3>
            <p class="text-on-surface-variant text-sm mb-8 font-body leading-relaxed max-w-sm line-clamp-3 min-h-[4.5em]">${p.descripcion}</p>
            <div class="mt-auto">
                <div class="mb-6">
                    <span class="text-outline text-[10px] line-through mb-1 block">${formatCurrency(p.precio_original)}</span>
                    <span class="text-4xl font-black text-on-surface font-headline leading-none block">${formatCurrency(p.precio)}</span>
                </div>
                <div class="lg:flex lg:items-center">
                    <button onclick="addToCartById('${p.id}')" class="w-full lg:w-auto bg-on-surface text-surface px-8 py-4 md:px-10 md:py-5 font-headline font-black uppercase text-sm tracking-widest hover:bg-primary hover:text-on-primary transition-all shadow-2xl tactical-bracket">Adquirir Suministros</button>
                </div>
            </div>
        </div>
    `;

    if (dots) {
        dots.innerHTML = offers.map((_, i) => `
            <button onclick="currentOfferIdx=${i}; renderOffer()" class="w-3 h-3 rounded-full transition-all ${i === currentOfferIdx ? 'bg-primary w-8' : 'bg-outline-variant/30 hover:bg-outline-variant'}"></button>
        `).join('');
    }
}

/**
 * Inicializa y configura el catálogo en catalogo.html procesando filtros provenientes de URL (categorías y búsquedas).
 */
async function loadCatalog() {
    const container = document.getElementById('catalog-container');
    if (!container) return;

    const products = await fetchProducts();
    const params = new URLSearchParams(window.location.search);
    const catQuery = params.get('cat')?.toLowerCase();
    const searchQuery = params.get('q')?.toLowerCase();

    const checkboxes = document.querySelectorAll('aside input[type="checkbox"]');
    if (catQuery) {
        const normalizedQuery = normalizeText(catQuery);

        checkboxes.forEach(cb => {
            const label = normalizeText(cb.nextElementSibling.innerText);
            if (label.includes(normalizedQuery) || normalizedQuery.includes(label)) {
                cb.checked = true;
            }
        });
    }

    const titleEl = document.querySelector('h1');
    if (searchQuery && titleEl) titleEl.innerText = `BÚSQUEDA: ${searchQuery.toUpperCase()}`;
    else if (catQuery && titleEl) titleEl.innerText = `CATEGORÍA: ${catQuery.toUpperCase()}`;

    setupFilters(products);
}

/**
 * Ordena un listado de productos basándose en una prioridad seleccionada.
 * @param {Object[]} items - Lista de productos a ordenar.
 * @param {string} priority - Criterio de ordenamiento ('precio-asc', 'precio-desc', 'nuevo').
 * @returns {Object[]} - Array ordenado.
 */
function applyPrioritySort(items, priority) {
    const sorted = [...items];
    switch (priority) {
        case 'precio-asc':
            return sorted.sort((a, b) => a.precio - b.precio);
        case 'precio-desc':
            return sorted.sort((a, b) => b.precio - a.precio);
        case 'nuevo':
            return sorted.reverse(); 
        default:
            return sorted;
    }
}

/**
 * Renderiza el listado del catálogo aplicando animaciones fluidas de entrada y salida
 * para las tarjetas y ajuste dinámico en la altura del contenedor.
 * @param {Object[]} items - Elementos resultantes de aplicar los filtros activos.
 */
function renderCatalog(items) {
    const container = document.getElementById('catalog-container');
    if (!container) return;

    const countEl = document.getElementById('product-count');
    const prioritySelect = document.getElementById('priority-select');

    const prevHeight = container.offsetHeight;

    let displayItems = items;
    if (prioritySelect) {
        displayItems = applyPrioritySort(items, prioritySelect.value);
    }

    if (countEl) countEl.innerText = `${displayItems.length} UNIDADES OPERATIVAS ENCONTRADAS`;

    Array.from(container.children).forEach(child => {
        if (!child.classList.contains('product-card') && !child.classList.contains('col-span-full')) {
            child.remove();
        }
    });

    const currentCards = Array.from(container.children).filter(child => child.classList.contains('product-card'));
    const currentMap = new Map();
    currentCards.forEach(card => {
        const id = card.getAttribute('data-product-id');
        if (id) currentMap.set(id, card);
    });

    const targetIds = new Set(displayItems.map(p => p.id));

    const exitingCards = [];
    currentCards.forEach(card => {
        const id = card.getAttribute('data-product-id');
        if (!targetIds.has(id)) {
            card.classList.add('exiting');
            exitingCards.push(card);
        }
    });

    function adjustHeight() {
        container.style.transition = 'none';
        container.style.minHeight = '';
        const newHeight = container.offsetHeight;

        if (prevHeight > 0 && Math.abs(prevHeight - newHeight) > 10) {
            container.style.minHeight = `${prevHeight}px`;
            container.offsetHeight; 
            container.style.transition = 'min-height 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
            container.style.minHeight = `${newHeight}px`;
        }
    }

    if (displayItems.length === 0) {
        setTimeout(() => {
            if (container.querySelectorAll('.product-card:not(.exiting)').length === 0) {
                container.innerHTML = `<div class="col-span-full py-20 text-center text-outline-variant uppercase tracking-widest text-xs border border-dashed border-outline-variant/10 italic">No se han encontrado suministros con estas especificaciones.</div>`;
                adjustHeight();
            }
        }, 300);
        
        currentCards.forEach(card => card.classList.add('exiting'));
        setTimeout(() => currentCards.forEach(card => card.remove()), 300);
        adjustHeight();
        return;
    }

    const emptyMsg = container.querySelector('.col-span-full');
    if (emptyMsg) emptyMsg.remove();

    const activeCards = displayItems.map(p => {
        let card = currentMap.get(p.id);
        if (!card) {
            
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = createProductCard(p).trim();
            card = tempDiv.firstChild;
            card.classList.add('entering');
            card.classList.remove('reveal-3d'); 
        } else {
            card.classList.remove('exiting'); 
        }
        return card;
    });

    currentCards.forEach(card => {
        const id = card.getAttribute('data-product-id');
        if (targetIds.has(id)) {
            card.remove();
        }
    });

    activeCards.forEach(card => {
        container.appendChild(card);
    });

    requestAnimationFrame(() => {
        setTimeout(() => {
            activeCards.forEach(card => {
                if (card.classList.contains('entering')) {
                    card.classList.remove('entering');
                }
            });
            if (window.refreshScrollAnimations) window.refreshScrollAnimations();
        }, 50);
    });

    setTimeout(() => {
        exitingCards.forEach(card => card.remove());
        adjustHeight();
    }, 300);

    adjustHeight();
}

/**
 * Enlaza los controles interactivos laterales (checkboxes, selectores de orden y barra de rango)
 * y gestiona el conmutador de vista en rejilla / lista.
 * @param {Object[]} allProducts - Colección completa de productos sin filtrar.
 */
function setupFilters(allProducts) {
    const checkboxes = document.querySelectorAll('aside input[type="checkbox"]');
    const range = document.querySelector('aside input[type="range"]');
    const prioritySelect = document.getElementById('priority-select');

    const viewGridBtn = document.getElementById('view-grid-btn');
    const viewListBtn = document.getElementById('view-list-btn');
    const container = document.getElementById('catalog-container');
    let currentView = localStorage.getItem('nexus_catalog_view') || 'grid';

    const updateViewUI = (view) => {
        if (view === 'list') {
            if (container) container.classList.add('catalog--list-view');
            if (viewListBtn) {
                viewListBtn.classList.add('text-primary', 'bg-primary/10', 'border-primary/20');
                viewListBtn.classList.remove('text-outline');
            }
            if (viewGridBtn) {
                viewGridBtn.classList.remove('text-primary', 'bg-primary/10', 'border-primary/20');
                viewGridBtn.classList.add('text-outline');
            }
        } else {
            if (container) container.classList.remove('catalog--list-view');
            if (viewGridBtn) {
                viewGridBtn.classList.add('text-primary', 'bg-primary/10', 'border-primary/20');
                viewGridBtn.classList.remove('text-outline');
            }
            if (viewListBtn) {
                viewListBtn.classList.remove('text-primary', 'bg-primary/10', 'border-primary/20');
                viewListBtn.classList.add('text-outline');
            }
        }
        localStorage.setItem('nexus_catalog_view', view);
        if (typeof adjustHeight === 'function') setTimeout(adjustHeight, 150);
    };

    if (viewGridBtn && viewListBtn) {
        viewGridBtn.addEventListener('click', () => updateViewUI('grid'));
        viewListBtn.addEventListener('click', () => updateViewUI('list'));
        updateViewUI(currentView);
    }

    const params = new URLSearchParams(window.location.search);
    const searchQuery = params.get('q')?.toLowerCase();

    const applyFilters = (shouldScan = true) => {
        
        if (shouldScan) {
            const laser = document.getElementById('radar-laser-sweep');
            if (laser) {
                laser.classList.remove('radar-scanning');
                void laser.offsetWidth; 
                laser.classList.add('radar-scanning');
            }
        }

        const selectedCats = Array.from(checkboxes)
            .filter(i => i.checked)
            .map(i => normalizeText(i.nextElementSibling.innerText));

        const maxPrice = range ? parseInt(range.value) : 2000;

        let filtered = allProducts.filter(p => p.precio <= maxPrice);

        if (selectedCats.length > 0) {
            filtered = filtered.filter(p => {
                const pCat = normalizeText(p.categoria);
                return selectedCats.some(cat => pCat.includes(cat) || cat.includes(pCat));
            });
        }

        if (searchQuery) {
            filtered = filtered.filter(p =>
                p.nombre.toLowerCase().includes(searchQuery) ||
                p.descripcion.toLowerCase().includes(searchQuery)
            );
        }

        renderCatalog(filtered);
    };

    checkboxes.forEach(c => c.addEventListener('change', () => applyFilters(true)));
    
    if (range) {
        const display = document.getElementById('price-display');
        range.addEventListener('input', (e) => {
            if (display) {
                display.innerText = `${e.target.value}€`;

                display.classList.add('neon-blink');
                clearTimeout(display.blinkTimeout);
                display.blinkTimeout = setTimeout(() => {
                    display.classList.remove('neon-blink');
                }, 200);
            }
            applyFilters(false); 
        });

        range.addEventListener('change', () => {
            applyFilters(true);
        });
    }

    if (prioritySelect) {
        prioritySelect.addEventListener('change', () => applyFilters(true));
    }

    applyFilters(true); 
}

/**
 * Genera métricas HUD de rendimiento simuladas coherentes para cada categoría de producto.
 * @param {Object} p - Objeto con datos del producto.
 * @returns {Object[]} - Array con etiquetas, valores de texto y porcentajes de barra.
 */
function getProductStats(p) {
    const idNum = parseInt(p.id.replace(/\D/g, '')) || 5;
    let stats = [];

    if (p.categoria === 'Fusiles') {
        stats = [
            { label: 'POTENCIA (FPS)', value: '345 FPS', percent: 70 },
            { label: 'ALCANCE EFECTIVO', value: '55 METROS', percent: 65 },
            { label: 'CADENCIA', value: '850 DPM', percent: 75 },
            { label: 'MANIOBRABILIDAD', value: 'INTERMEDIA', percent: 55 },
            { label: 'FIABILIDAD TÁCTICA', value: 'VERIFICADA', percent: 95 }
        ];
    } else if (p.categoria === 'Pistolas') {
        stats = [
            { label: 'POTENCIA (FPS)', value: '300 FPS', percent: 50 },
            { label: 'ALCANCE EFECTIVO', value: '35 METROS', percent: 40 },
            { label: 'CADENCIA', value: 'SEMI-AUTO', percent: 45 },
            { label: 'MANIOBRABILIDAD', value: 'EXCELENTE', percent: 90 },
            { label: 'FIABILIDAD TÁCTICA', value: 'VERIFICADA', percent: 90 }
        ];
    } else if (p.categoria === 'Equipamiento' || p.categoria === 'Protección') {
        stats = [
            { label: 'MOVILIDAD', value: 'ALTA', percent: 80 },
            { label: 'PROTECCIÓN BALÍSTICA', value: 'NIVEL IIIA', percent: 75 },
            { label: 'ERGONOMÍA TÁCTICA', value: 'PREMIUM', percent: 90 },
            { label: 'PESO OPERATIVO', value: 'LIGERO', percent: 85 },
            { label: 'AJUSTABILIDAD', value: 'TOTAL', percent: 95 }
        ];
    } else {
        stats = [
            { label: 'COMPATIBILIDAD', value: 'UNIVERSAL', percent: 90 },
            { label: 'DURABILIDAD', value: 'REFORZADO', percent: 85 },
            { label: 'PESO ADICIONAL', value: 'MÍNIMO', percent: 95 },
            { label: 'ERGONOMÍA', value: 'OPTIMIZADA', percent: 80 },
            { label: 'ESTANDARIZACIÓN', value: 'MIL-SPEC', percent: 90 }
        ];
    }

    return stats.map(s => {
        const offset = ((idNum * s.label.length) % 15) - 7;
        const finalPercent = Math.max(30, Math.min(100, s.percent + offset));
        return { ...s, percent: finalPercent };
    });
}

/**
 * Conmuta entre las imágenes adicionales de la galería del producto en la ficha técnica.
 * @param {HTMLElement} thumbnailEl - Elemento contenedor de miniatura clicado.
 * @param {string} newSrc - Ruta de la nueva imagen.
 */
function switchProductImage(thumbnailEl, newSrc) {
    const mainImg = document.getElementById('main-product-image');
    if (!mainImg) return;

    mainImg.classList.add('opacity-0');
    mainImg.style.transition = 'opacity 0.2s ease-in-out';

    const parent = thumbnailEl.parentElement;
    if (parent) {
        Array.from(parent.children).forEach(child => {
            child.classList.remove('border-secondary');
            child.classList.add('border-transparent');
        });
    }
    thumbnailEl.classList.remove('border-transparent');
    thumbnailEl.classList.add('border-secondary');

    setTimeout(() => {
        mainImg.src = newSrc;
        mainImg.onload = () => {
            mainImg.classList.remove('opacity-0'); 
        };
        
        if (mainImg.complete) {
            mainImg.classList.remove('opacity-0');
        }
    }, 200);
}

/**
 * Dibuja y genera dinámicamente toda la ficha de detalle en producto.html a partir de la ID de URL.
 */
async function loadProductDetail() {
    const container = document.getElementById('product-detail');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const products = await fetchProducts();
    const p = products.find(x => x.id === id);

    if (!p) {
        container.innerHTML = `
            <div class="py-20 text-center">
                <h2 class="font-headline text-4xl font-black mb-4">SUMINISTRO EXTRAVIADO</h2>
                <p class="text-outline uppercase tracking-widest text-sm mb-8">El hardware solicitado no figura en el manifiesto de carga.</p>
                <a href="catalogo.html" class="bg-primary text-on-primary px-8 py-4 font-black uppercase text-xs tracking-[0.2em] tactical-bracket">Volver al Armero</a>
            </div>
        `;
        return;
    }

    const hasDiscount = p.rebaja && p.rebaja !== "0%";
    const isWished = typeof isInWishlist === 'function' ? isInWishlist(p.id) : false;
    
    const accessories = products.filter(x => x.categoria === 'Accesorios' && x.id !== p.id).slice(0, 4);
    const stats = getProductStats(p);

    container.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 md:px-8">
            <!-- Breadcrumbs / Ruta Táctica Navegacional -->
            <div class="flex items-center gap-2 mb-8 text-[9px] font-black uppercase tracking-[0.25em] text-outline mt-8">
                <a href="index.html" class="hover:text-primary transition-colors">Inicio</a>
                <span class="text-outline/40">/</span>
                <a href="catalogo.html" class="hover:text-primary transition-colors">Manifiesto</a>
                <span class="text-outline/40">/</span>
                <span class="text-outline/60">${p.categoria}</span>
                <span class="text-outline/40">/</span>
                <span class="text-secondary">${p.id}</span>
                <span class="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping ml-auto"></span>
                <span class="text-[8px] text-green-500 font-bold tracking-widest font-mono">CONEXIÓN TÁCTICA SECURE_LNK_A9</span>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-fade-in">
                <!-- Visor / Galería Principal de Fotos (Izquierda) -->
                <div class="lg:col-span-7 flex flex-col gap-4">
                    <div class="relative aspect-[4/3] bg-surface-container-lowest blueprint-pattern-fine overflow-hidden group border border-outline-variant/10 p-12">
                        <!-- Línea láser de barrido holográfico de escaneo decorativo -->
                        <div class="holographic-scanner"></div>
                        
                        <img id="main-product-image" src="${p.imagen}" class="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105 z-10 relative" alt="${p.nombre}">
                        
                        <!-- Brackets / Retículas del Visor Táctico -->
                        <div class="target-hud absolute inset-6 pointer-events-none opacity-45 group-hover:opacity-100 transition-opacity duration-300 z-10">
                            <div class="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary top-left"></div>
                            <div class="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary top-right"></div>
                            <div class="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary bottom-left"></div>
                            <div class="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary bottom-right"></div>
                        </div>

                        <!-- Favorito en Ficha -->
                        <button onclick="toggleWishlist('${p.id}')" class="absolute top-6 right-6 w-14 h-14 bg-surface-variant/40 backdrop-blur-2xl border border-white/5 flex items-center justify-center text-on-surface hover:bg-error/20 hover:text-error transition-all shadow-2xl wishlist-btn ${isWished ? 'is-active' : ''} z-20" data-id="${p.id}">
                            <span class="main-heart material-symbols-outlined text-2xl transition-all" style="font-variation-settings: 'FILL' ${isWished ? 1 : 0}">favorite</span>
                            <span class="broken-heart material-symbols-outlined text-2xl">heart_broken</span>
                        </button>
                        
                        ${hasDiscount ? `<div class="absolute top-6 left-6 bg-tertiary text-on-tertiary font-black text-[10px] px-3 py-1 uppercase tracking-widest shadow-2xl z-20">OFERTA: -${p.rebaja}</div>` : ''}
                    </div>
                    
                    <!-- Miniaturas Alternativas -->
                    <div class="grid grid-cols-4 gap-4">
                        ${(p.imagenes || [p.imagen, p.imagen, p.imagen]).map((img, idx) => `
                            <div onclick="switchProductImage(this, '${img}')" 
                                 class="aspect-square bg-surface-container-high cursor-pointer border-2 ${idx === 0 ? 'border-secondary' : 'border-transparent'} hover:border-secondary transition-all overflow-hidden opacity-100 p-2">
                                <img src="${img}" class="w-full h-full object-contain" alt="Vista ${idx + 1}">
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Panel de Detalles y Despliegue de compra (Derecha) -->
                <div class="lg:col-span-5 flex flex-col">
                    <div class="mb-4 flex items-center gap-2">
                        <span class="bg-primary-container text-primary px-2 py-0.5 text-[10px] font-black tracking-widest uppercase">SERIE ÉLITE</span>
                        <span class="text-secondary text-[10px] font-bold tracking-widest uppercase ml-auto">SKU: ${p.id.toUpperCase()}</span>
                    </div>
                    
                    <h1 class="font-headline text-5xl md:text-6xl font-black tracking-tighter leading-none mb-6 text-primary uppercase">${p.nombre}</h1>
                    
                    <p class="text-on-surface-variant font-body text-base leading-relaxed mb-8 opacity-80">
                        ${p.descripcion}
                    </p>

                    <!-- Indicadores de Calibración de Rendimiento HUD (Gauges) -->
                    <div class="space-y-4 mb-8">
                        ${stats.map(s => `
                            <div class="space-y-1">
                                <div class="flex justify-between items-center text-[9px] font-black tracking-widest uppercase">
                                    <span class="text-on-surface/70">${s.label}</span>
                                    <span class="text-secondary">${s.value}</span>
                                </div>
                                <div class="hud-progress-container">
                                    <div class="hud-progress-bar" data-percent="${s.percent}" style="width: 0%"></div>
                                    <div class="hud-progress-segments"></div>
                                </div>
                            </div>
                        `).join('')}
                    </div>

                    <!-- Panel de Precios y Adición -->
                    <div class="bg-surface-container-low p-8 mb-8 border-l-4 border-secondary shadow-xl">
                        <div class="flex justify-between items-end mb-8 text-on-surface">
                            <div>
                                <span class="text-[9px] block uppercase tracking-[0.2em] text-outline mb-2">VALOR_MERCADO</span>
                                <div class="flex items-baseline gap-4">
                                    <span class="text-5xl font-headline font-black">${formatCurrency(p.precio)}</span>
                                    ${hasDiscount ? `<span class="text-lg text-outline line-through font-headline">${formatCurrency(p.precio_original)}</span>` : ''}
                                </div>
                            </div>
                            <div class="text-right">
                                <span class="flex items-center justify-end gap-2 text-green-500 text-[10px] font-black tracking-widest uppercase mb-1">
                                    <span class="w-2 h-2 bg-green-500 animate-pulse"></span>
                                    SUMINISTRO EN STOCK
                                </span>
                                <span class="text-outline text-[9px] block uppercase tracking-widest">LISTO PARA EL DESPLIEGUE</span>
                            </div>
                        </div>
                        
                        <button onclick="addToCartById('${p.id}')" 
                                class="w-full bg-tertiary text-on-tertiary font-headline font-black py-6 tracking-[0.3em] text-sm uppercase transition-all hover:brightness-110 active:scale-[0.98] shadow-lg tactical-btn-deploy flex items-center justify-center gap-4">
                             <span class="material-symbols-outlined text-lg animate-pulse">lock_open</span>
                            AÑADIR A LA ARMERÍA
                        </button>
                    </div>

                    <!-- Atributos Técnicos Rápidos -->
                    <div class="grid grid-cols-2 gap-px bg-outline-variant/20">
                        <div class="bg-surface-container-high p-5">
                            <span class="text-outline text-[9px] block uppercase tracking-widest mb-1">PLATAFORMA</span>
                            <span class="text-primary font-black text-xs uppercase tracking-wider">${p.plataforma || 'ESTÁNDAR'}</span>
                        </div>
                        <div class="bg-surface-container-high p-5">
                            <span class="text-outline text-[9px] block uppercase tracking-widest mb-1">CONSTRUCCIÓN</span>
                            <span class="text-primary font-black text-xs uppercase tracking-wider">${p.construccion || 'REFORZADA'}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Ficha Técnica Completa (Estilo Blueprint Técnico) -->
            <section class="mt-28">
                <div class="flex items-baseline gap-4 mb-10">
                    <h2 class="font-headline text-4xl font-black text-primary tracking-tighter uppercase">ESPECIFICACIONES TÉCNICAS</h2>
                    <div class="h-px flex-grow bg-outline-variant/30"></div>
                    <span class="font-headline text-xs font-black text-secondary tracking-widest uppercase">HOJA DE DATOS 
                </div>
                
                <div class="relative bg-surface-container-lowest blueprint-pattern p-10 md:p-16 overflow-hidden border border-outline-variant/10">
                    <div class="absolute top-6 left-6 text-[9px] text-primary/30 font-mono font-bold tracking-widest">ID_ESPEC: ${p.id}</div>
                    <div class="absolute bottom-6 right-6 text-[9px] text-primary/30 font-mono font-bold tracking-widest italic">CONFIDENCIAL 
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-x-20">
                        ${Object.entries(p).map(([key, value]) => {
                            
                            if (['id', 'nombre', 'precio', 'precio_original', 'descripcion', 'imagen', 'categoria', 'rebaja', 'vendido_el', 'plataforma', 'construccion', 'imagenes', 'destacado'].includes(key)) return '';
                            const label = key.replace(/_/g, ' ').toUpperCase();
                            return `
                                <div class="flex justify-between items-center py-5 border-b border-white/5 group hover:bg-white/5 transition-all px-4">
                                    <span class="text-on-surface-variant text-[10px] font-black tracking-[0.2em] uppercase">${label}</span>
                                    <span class="text-secondary font-headline font-black text-sm uppercase tracking-wider">${value}</span>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </section>

            <!-- Accesorios compatibles recomendados -->
            ${accessories.length > 0 ? `
            <section class="mt-28">
                <div class="flex items-baseline gap-4 mb-10">
                    <h2 class="font-headline text-4xl font-black text-primary tracking-tighter uppercase">EQUIPO COMPATIBLE</h2>
                    <div class="h-px flex-grow bg-outline-variant/30"></div>
                </div>
                
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    ${accessories.map(acc => createProductCard(acc)).join('')}
                </div>
            </section>
            ` : ''}

            <!-- Reportes de Misión / Opiniones de Clientes -->
            <section class="mt-28 mb-10">
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-16">
                    <div>
                        <h2 class="font-headline text-4xl font-black text-primary tracking-tighter uppercase mb-4 leading-none">REPORTE DE CAMPO</h2>
                        <div class="flex items-center gap-1 mb-8">
                            ${[1, 2, 3, 4, 5].map(i => `<span class="material-symbols-outlined text-secondary text-xl" style="font-variation-settings: 'FILL' ${i <= 4 ? 1 : 0}">star</span>`).join('')}
                            <span class="ml-4 font-headline font-black text-2xl text-on-surface">4.8 / 5.0</span>
                        </div>
                        <p class="text-on-surface-variant text-base mb-10 leading-relaxed font-body opacity-80">
                            Basado en 42 despliegues operativos verificados. El 100% de los especialistas recomiendan esta plataforma para entornos de alta intensidad.
                        </p>
                        <button class="w-full md:w-auto px-10 py-5 border-2 border-outline-variant/30 font-headline font-black text-[10px] tracking-[0.3em] uppercase hover:bg-surface-container-high transition-all text-on-surface">
                            SUBIR INFORME DE MISIÓN
                        </button>
                    </div>
                    
                    <div class="lg:col-span-2 space-y-8">
                        <div class="bg-surface-container-low p-8 border-l-4 border-primary shadow-xl relative overflow-hidden">
                            <div class="absolute right-4 bottom-4 combat-stamp text-[9px] px-3 py-1.5 border border-dashed border-primary/40 tracking-widest hidden md:block">
                                DEPLOYED 
                            </div>
                            <div class="flex justify-between items-start mb-6">
                                <div>
                                    <span class="text-primary font-black text-xs uppercase tracking-widest block mb-1">GHOST_OPERATOR_99</span>
                                    <span class="text-[9px] text-outline font-bold uppercase tracking-[0.2em]">COMBATE VERIFICADO 
                                </div>
                                <div class="flex gap-1 text-secondary">
                                    ${[1, 2, 3, 4, 5].map(() => `<span class="material-symbols-outlined text-sm" style="font-variation-settings: 'FILL' 1">star</span>`).join('')}
                                </div>
                            </div>
                            <p class="text-on-surface text-lg font-body italic leading-relaxed opacity-90 relative z-10">
                                "La respuesta al gatillo es quirúrgica. Utilizado en operaciones de 12 horas continuas con fiabilidad absoluta. Este equipo redefine el estándar de la armería."
                            </p>
                        </div>

                        <div class="bg-surface-container-low p-8 border-l-4 border-outline-variant shadow-xl opacity-70 relative overflow-hidden">
                            <div class="absolute right-4 bottom-4 combat-stamp text-[9px] px-3 py-1.5 border border-dashed border-outline-variant/40 tracking-widest hidden md:block">
                                ARCHIVED 
                            </div>
                            <div class="flex justify-between items-start mb-6">
                                <div>
                                    <span class="text-primary font-black text-xs uppercase tracking-widest block mb-1">VETERAN_SNAKE</span>
                                    <span class="text-[9px] text-outline font-bold uppercase tracking-[0.2em]">REPORTE RECIBIDO 
                                </div>
                                <div class="flex gap-1 text-secondary">
                                    ${[1, 2, 3, 4].map(() => `<span class="material-symbols-outlined text-sm" style="font-variation-settings: 'FILL' 1">star</span>`).join('')}
                                    <span class="material-symbols-outlined text-sm">star</span>
                                </div>
                            </div>
                            <p class="text-on-surface text-lg font-body italic leading-relaxed opacity-90 relative z-10">
                                "Construcción metálica robusta que aguanta cualquier castigo. Agrupamiento excepcional a 50 metros. Todo el personal de mi escuadra está rotando a este hardware."
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    `;

    setTimeout(() => {
        const bars = container.querySelectorAll('.hud-progress-bar');
        bars.forEach(b => {
            const pct = b.getAttribute('data-percent');
            b.style.width = `${pct}%`;
        });
    }, 100);
}

document.addEventListener("DOMContentLoaded", () => {
    loadArrivals();
    initSeasonDeals();
    loadCatalog();
    loadProductDetail();
});

window.addEventListener('wishlistUpdated', () => {
    const buttons = document.querySelectorAll('.wishlist-btn[data-id]');
    buttons.forEach(btn => {
        const id = btn.getAttribute('data-id');
        const mainHeart = btn.querySelector('.main-heart');

        if (typeof isInWishlist === 'function') {
            const isWished = isInWishlist(id);
            if (isWished) {
                btn.classList.add('is-active');
            } else {
                btn.classList.remove('is-active');
            }
            if (mainHeart) {
                mainHeart.style.fontVariationSettings = `'FILL' ${isWished ? 1 : 0}`;
            }
        }
    });
});
