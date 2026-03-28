/* assets/js/products.js */

async function fetchProducts() {
    try {
        const response = await fetch('data/productos.json');
        return await response.json();
    } catch (error) {
        console.error("Error al cargar productos:", error);
        return [];
    }
}

function createProductCard(p) {
    const hasDiscount = p.rebaja && p.rebaja !== "0%";
    const isWished = typeof isInWishlist === 'function' ? isInWishlist(p.id) : false;
    const productString = JSON.stringify(p).replace(/"/g, '&quot;');

    return `
        <div class="bg-surface-container-low p-6 group flex flex-col h-full transition-all hover:bg-surface-container-high relative border border-outline-variant/5 animate-slide-up shadow-lg">
            <!-- Media Area -->
            <div class="relative aspect-square mb-6 overflow-hidden bg-surface-container-lowest cursor-pointer group/img" onclick="window.location.href='producto.html?id=${p.id}'">
                <img alt="${p.nombre}" class="w-full h-full object-contain transition-transform duration-700 group-hover/img:scale-110 grayscale group-hover/img:grayscale-0" src="${p.imagen}">
                
                ${hasDiscount ? `<div class="absolute top-0 left-0 bg-tertiary text-on-tertiary text-[9px] font-black px-3 py-1 uppercase tracking-widest z-10 shadow-xl">OFERTA: -${p.rebaja}</div>` : ''}
                
                <!-- HUD Overlay -->
                <div class="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                
                <!-- Quick Action HUD -->
                <button onclick="event.stopPropagation(); toggleWishlist('${p.id}')" class="absolute top-4 right-4 w-10 h-10 bg-surface-variant/80 backdrop-blur-xl flex items-center justify-center text-on-surface hover:bg-error/20 hover:text-error transition-all z-20 shadow-2xl group/wish" data-id="${p.id}">
                    <span class="main-heart material-symbols-outlined text-lg transition-all ${isWished ? 'group-hover/wish:hidden' : ''}" style="font-variation-settings: 'FILL' ${isWished ? 1 : 0}">favorite</span>
                    <span class="broken-heart material-symbols-outlined text-lg hidden ${isWished ? 'group-hover/wish:block' : ''}">heart_broken</span>
                </button>
            </div>

            <!-- Meta Area -->
            <div class="flex flex-col flex-grow">
                <div class="flex justify-between items-center mb-3">
                    <span class="text-[9px] font-black text-secondary uppercase tracking-[0.3em]">${p.categoria}</span>
                    <div class="h-px flex-grow mx-4 bg-outline-variant/10"></div>
                    <span class="text-[8px] font-black text-outline uppercase tracking-widest">${p.id.split('-').pop()}</span>
                </div>
                
                <h3 class="font-headline font-black text-on-surface text-base uppercase leading-tight mb-4 group-hover:text-primary transition-colors cursor-pointer" onclick="window.location.href='producto.html?id=${p.id}'">
                    ${p.nombre}
                </h3>
                
                <div class="mt-auto pt-6 border-t border-outline-variant/5 flex items-center justify-between">
                    <div class="flex flex-col">
                        ${hasDiscount ? `<span class="text-[9px] text-outline line-through mb-0.5">${p.precio_original.toFixed(2)}€</span>` : ''}
                        <span class="text-xl font-black text-primary font-headline tracking-tighter">${p.precio.toFixed(2)}€</span>
                    </div>
                    
                    <button onclick='addToCart(${productString})' class="w-12 h-12 bg-primary/10 text-primary hover:bg-primary hover:text-on-primary flex items-center justify-center transition-all shadow-sm group/cart">
                        <span class="material-symbols-outlined text-xl transition-transform group-hover/cart:scale-110">shopping_cart</span>
                    </button>
                </div>
            </div>
            
            <!-- Technical Accent -->
            <div class="absolute -bottom-px left-0 w-0 group-hover:w-full h-0.5 bg-secondary transition-all duration-500"></div>
        </div>
    `;
}

// Carga de Novedades (Index)
async function loadArrivals() {
    const container = document.getElementById('arrivals-container');
    if (!container) return;
    const products = await fetchProducts();
    const latest = products.slice(-8).reverse();
    container.innerHTML = latest.map(p => createProductCard(p)).join('');
    if (window.refreshScrollAnimations) window.refreshScrollAnimations();
}

// Slider de Ofertas (Index)
let currentOfferIdx = 0;
let offers = [];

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

function renderOffer() {
    const container = document.getElementById('season-offers-container');
    const panel = document.getElementById('offer-details-panel');
    const dots = document.getElementById('offer-dots');
    if (!container || !panel) return;

    const p = offers[currentOfferIdx];

    container.innerHTML = `
        <img src="${p.imagen}" class="w-full h-full object-contain p-12 transition-all duration-1000 scale-in" alt="${p.nombre}">
        <div class="absolute top-8 left-8 bg-tertiary text-on-tertiary font-black text-xs px-4 py-2 uppercase tracking-widest shadow-xl animate-bounce">-${p.rebaja} OFERTA</div>
    `;

    panel.innerHTML = `
        <div class="animate-slide-up">
            <span class="text-primary font-black text-[10px] uppercase tracking-[0.3em] mb-4 block">${p.categoria}</span>
            <h3 class="font-headline text-5xl font-black text-on-surface mb-6 leading-none tracking-tighter uppercase">${p.nombre}</h3>
            <p class="text-on-surface-variant text-sm mb-10 font-body leading-relaxed max-w-sm">${p.descripcion}</p>
            <div class="flex items-center gap-6 mb-12">
                <div class="flex flex-col">
                    <span class="text-outline text-xs line-through mb-1">${p.precio_original.toFixed(2)}€</span>
                    <span class="text-4xl font-black text-on-surface font-headline">${p.precio.toFixed(2)}€</span>
                </div>
                <button onclick='addToCart(${JSON.stringify(p).replace(/'/g, "&apos;")})' class="bg-on-surface text-surface px-10 py-5 font-headline font-black uppercase tracking-widest hover:bg-primary hover:text-on-primary transition-all shadow-2xl">Adquirir Suministros</button>
            </div>
        </div>
    `;

    dots.innerHTML = offers.map((_, i) => `
        <button onclick="currentOfferIdx=${i}; renderOffer()" class="w-3 h-3 rounded-full transition-all ${i === currentOfferIdx ? 'bg-primary w-8' : 'bg-outline-variant/30 hover:bg-outline-variant'}"></button>
    `).join('');
}

// Catálogo Filtrado
async function loadCatalog() {
    const container = document.getElementById('catalog-container');
    if (!container) return;

    const products = await fetchProducts();
    const params = new URLSearchParams(window.location.search);
    const catQuery = params.get('cat')?.toLowerCase();
    const searchQuery = params.get('q')?.toLowerCase();

    // Sincronizar UI con URL
    const checkboxes = document.querySelectorAll('aside input[type="checkbox"]');
    if (catQuery) {
        const normalize = (str) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const normalizedQuery = normalize(catQuery);

        checkboxes.forEach(cb => {
            const label = normalize(cb.nextElementSibling.innerText);
            if (label.includes(normalizedQuery) || normalizedQuery.includes(label)) {
                cb.checked = true;
            }
        });
    }

    // Actualizar Título
    const titleEl = document.querySelector('h1');
    if (searchQuery && titleEl) titleEl.innerText = `BÚSQUEDA: ${searchQuery.toUpperCase()}`;
    else if (catQuery && titleEl) titleEl.innerText = `CATEGORÍA: ${catQuery.toUpperCase()}`;

    // Inicializar filtros
    setupFilters(products);
}

function applyPrioritySort(items, priority) {
    const sorted = [...items];
    switch (priority) {
        case 'precio-asc':
            return sorted.sort((a, b) => a.precio - b.precio);
        case 'precio-desc':
            return sorted.sort((a, b) => b.precio - a.precio);
        case 'nuevo':
            return sorted.reverse(); // Asumiendo que los últimos en JSON son los más nuevos
        default:
            return sorted;
    }
}

function renderCatalog(items) {
    const container = document.getElementById('catalog-container');
    const countEl = document.getElementById('product-count');
    const prioritySelect = document.getElementById('priority-select');

    let displayItems = items;
    if (prioritySelect) {
        displayItems = applyPrioritySort(items, prioritySelect.value);
    }

    if (displayItems.length === 0) {
        container.innerHTML = `<div class="col-span-full py-20 text-center text-outline-variant uppercase tracking-widest text-xs border border-dashed border-outline-variant/10 italic">No se han encontrado suministros con estas especificaciones.</div>`;
    } else {
        container.innerHTML = displayItems.map(p => createProductCard(p)).join('');
        if (window.refreshScrollAnimations) window.refreshScrollAnimations();
    }

    if (countEl) countEl.innerText = `${displayItems.length} UNIDADES OPERATIVAS ENCONTRADAS`;
}

function setupFilters(allProducts) {
    const checkboxes = document.querySelectorAll('aside input[type="checkbox"]');
    const range = document.querySelector('aside input[type="range"]');
    const prioritySelect = document.getElementById('priority-select');

    const params = new URLSearchParams(window.location.search);
    const searchQuery = params.get('q')?.toLowerCase();

    const applyFilters = () => {
        const normalize = (str) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

        const selectedCats = Array.from(checkboxes)
            .filter(i => i.checked)
            .map(i => normalize(i.nextElementSibling.innerText));

        const maxPrice = range ? parseInt(range.value) : 2000;

        let filtered = allProducts.filter(p => p.precio <= maxPrice);

        // Filtro de Categoría
        if (selectedCats.length > 0) {
            filtered = filtered.filter(p => {
                const pCat = normalize(p.categoria);
                return selectedCats.some(cat => pCat.includes(cat) || cat.includes(pCat));
            });
        }

        // Filtro de Búsqueda (si existe en URL)
        if (searchQuery) {
            filtered = filtered.filter(p =>
                p.nombre.toLowerCase().includes(searchQuery) ||
                p.descripcion.toLowerCase().includes(searchQuery)
            );
        }

        renderCatalog(filtered);
    };

    checkboxes.forEach(c => c.addEventListener('change', applyFilters));
    if (range) {
        range.addEventListener('input', (e) => {
            const val = e.target.nextElementSibling.querySelector('span:last-child');
            if (val) val.innerText = `${e.target.value}€`;
            applyFilters();
        });
    }

    if (prioritySelect) {
        prioritySelect.addEventListener('change', applyFilters);
    }

    // Ejecución inicial
    applyFilters();
}

// Detalle de Producto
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
                <a href="catalogo.html" class="bg-primary text-on-primary px-8 py-4 font-black uppercase text-xs tracking-[0.2em]">Volver al Armero</a>
            </div>
        `;
        return;
    }

    const hasDiscount = p.rebaja && p.rebaja !== "0%";
    const isWished = typeof isInWishlist === 'function' ? isInWishlist(p.id) : false;
    // Obtener accesorios sugeridos (otros productos de la misma categoría o aleatorios)
    const accessories = products.filter(x => x.categoria === 'Accesorios' && x.id !== p.id).slice(0, 4);

    const productString = JSON.stringify(p).replace(/"/g, '&quot;');

    container.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 md:px-8">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-fade-in mt-12">
                <!-- Gallery (Left - 7 Columns) -->
                <div class="lg:col-span-7 flex flex-col gap-4">
                    <div class="relative aspect-[4/3] bg-surface-container-low overflow-hidden group border border-outline-variant/10">
                        <img id="main-product-image" src="${p.imagen}" class="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105" alt="${p.nombre}">
                        
                        <!-- HUD Wishlist -->
                        <button onclick="toggleWishlist('${p.id}')" class="absolute top-6 right-6 w-14 h-14 bg-surface-variant/40 backdrop-blur-2xl border border-white/5 flex items-center justify-center text-on-surface hover:bg-error/20 hover:text-error transition-all shadow-2xl group/wish" data-id="${p.id}">
                            <span class="main-heart material-symbols-outlined text-2xl transition-all ${isWished ? 'group-hover/wish:hidden' : ''}" style="font-variation-settings: 'FILL' ${isWished ? 1 : 0}">favorite</span>
                            <span class="broken-heart material-symbols-outlined text-2xl hidden ${isWished ? 'group-hover/wish:block' : ''}">heart_broken</span>
                        </button>
                        
                        ${hasDiscount ? `<div class="absolute top-6 left-6 bg-tertiary text-on-tertiary font-black text-[10px] px-3 py-1 uppercase tracking-widest shadow-2xl">OFERTA: -${p.rebaja}</div>` : ''}
                    </div>
                    
                    <!-- Thumbnails -->
                    <div class="grid grid-cols-4 gap-4">
                        ${(p.imagenes || [p.imagen, p.imagen, p.imagen]).slice(0, 4).map((img, idx) => `
                            <div onclick="document.getElementById('main-product-image').src='${img}'; this.parentElement.querySelectorAll('div').forEach(d => d.classList.remove('border-secondary')); this.classList.add('border-secondary')" 
                                 class="aspect-square bg-surface-container-high cursor-pointer border-2 ${idx === 0 ? 'border-secondary' : 'border-transparent'} hover:border-secondary transition-all overflow-hidden opacity-100 p-2">
                                <img src="${img}" class="w-full h-full object-contain" alt="Vista ${idx + 1}">
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Product Details (Right - 5 Columns) -->
                <div class="lg:col-span-5 flex flex-col">
                    <div class="mb-4 flex items-center gap-2">
                        <span class="bg-primary-container text-primary px-2 py-0.5 text-[10px] font-black tracking-widest uppercase">SERIE ÉLITE</span>
                        <span class="text-secondary text-[10px] font-bold tracking-widest uppercase ml-auto">SKU: ${p.id.toUpperCase()}</span>
                    </div>
                    
                    <h1 class="font-headline text-5xl md:text-6xl font-black tracking-tighter leading-none mb-6 text-primary uppercase">${p.nombre}</h1>
                    
                    <p class="text-on-surface-variant font-body text-base leading-relaxed mb-8 opacity-80">
                        ${p.descripcion}
                    </p>

                    <div class="bg-surface-container-low p-8 mb-8 border-l-4 border-secondary shadow-xl">
                        <div class="flex justify-between items-end mb-8 text-on-surface">
                            <div>
                                <span class="text-[9px] block uppercase tracking-[0.2em] text-outline mb-2">VALOR_MERCADO</span>
                                <div class="flex items-baseline gap-4">
                                    <span class="text-5xl font-headline font-black">${p.precio.toFixed(2)}€</span>
                                    ${hasDiscount ? `<span class="text-lg text-outline line-through font-headline">${p.precio_original.toFixed(2)}€</span>` : ''}
                                </div>
                            </div>
                            <div class="text-right">
                                <span class="flex items-center justify-end gap-2 text-green-500 text-[10px] font-black tracking-widest uppercase mb-1">
                                    <span class="w-2 h-2 bg-green-500"></span>
                                    SUMINISTRO EN STOCK
                                </span>
                                <span class="text-outline text-[9px] block uppercase tracking-widest">LISTO PARA EL DESPLIEGUE</span>
                            </div>
                        </div>
                        
                        <button onclick='addToCart(${productString})' 
                                class="w-full bg-tertiary text-on-tertiary font-headline font-black py-6 tracking-[0.3em] text-sm uppercase transition-all hover:brightness-110 active:scale-[0.98] shadow-lg">
                            AÑADIR A LA ARMERÍA
                        </button>
                    </div>

                    <!-- Quick Attributes -->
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

            <!-- Technical Specifications Table (Blueprint Style) -->
            <section class="mt-28">
                <div class="flex items-baseline gap-4 mb-10">
                    <h2 class="font-headline text-4xl font-black text-primary tracking-tighter uppercase">ESPECIFICACIONES TÉCNICAS</h2>
                    <div class="h-px flex-grow bg-outline-variant/30"></div>
                    <span class="font-headline text-xs font-black text-secondary tracking-widest uppercase">HOJA DE DATOS // ${p.id.split('-').pop()}</span>
                </div>
                
                <div class="relative bg-surface-container-lowest blueprint-pattern p-10 md:p-16 overflow-hidden border border-outline-variant/10">
                    <!-- Decorative Blueprint Elements -->
                    <div class="absolute top-6 left-6 text-[9px] text-primary/30 font-mono font-bold tracking-widest">ID_ESPEC: ${p.id}</div>
                    <div class="absolute bottom-6 right-6 text-[9px] text-primary/30 font-mono font-bold tracking-widest italic">CONFIDENCIAL // NEXUS_SYSTEMS_ARMORY</div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-x-20">
                        ${Object.entries(p).map(([key, value]) => {
        if (['id', 'nombre', 'precio', 'precio_original', 'descripcion', 'imagen', 'categoria', 'rebaja', 'vendido_el', 'plataforma', 'construccion', 'imagenes'].includes(key)) return '';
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

            <!-- Accessories Bento Grid -->
            ${accessories.length > 0 ? `
            <section class="mt-28">
                <div class="flex items-baseline gap-4 mb-10">
                    <h2 class="font-headline text-4xl font-black text-primary tracking-tighter uppercase">EQUIPO COMPATIBLE</h2>
                    <div class="h-px flex-grow bg-outline-variant/30"></div>
                </div>
                
                <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
                    ${accessories.map(acc => `
                        <div onclick="window.location.href='producto.html?id=${acc.id}'" class="bg-surface-container-low group cursor-pointer border-t-2 border-transparent hover:border-secondary transition-all shadow-lg flex flex-col h-full">
                            <div class="aspect-square bg-surface-container overflow-hidden p-6">
                                <img src="${acc.imagen}" class="w-full h-full object-contain grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110" alt="${acc.nombre}">
                            </div>
                            <div class="p-6">
                                <span class="text-[9px] text-secondary font-black tracking-[0.2em] uppercase mb-2 block">${acc.categoria}</span>
                                <h3 class="font-headline font-black text-xs text-on-surface uppercase mb-4 tracking-wider leading-tight">${acc.nombre}</h3>
                                <span class="text-primary font-black text-sm font-headline">${acc.precio.toFixed(2)}€</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </section>
            ` : ''}

            <!-- Reviews Section -->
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
                        <div class="bg-surface-container-low p-8 border-l-4 border-primary shadow-xl">
                            <div class="flex justify-between items-start mb-6">
                                <div>
                                    <span class="text-primary font-black text-xs uppercase tracking-widest block mb-1">GHOST_OPERATOR_99</span>
                                    <span class="text-[9px] text-outline font-bold uppercase tracking-[0.2em]">COMBATE VERIFICADO // FEB 2024</span>
                                </div>
                                <div class="flex gap-1 text-secondary">
                                    ${[1, 2, 3, 4, 5].map(() => `<span class="material-symbols-outlined text-sm" style="font-variation-settings: 'FILL' 1">star</span>`).join('')}
                                </div>
                            </div>
                            <p class="text-on-surface text-lg font-body italic leading-relaxed opacity-90">
                                "La respuesta al gatillo es quirúrgica. Utilizado en operaciones de 12 horas continuas con fiabilidad absoluta. Este equipo redefine el estándar de la armería."
                            </p>
                        </div>

                        <div class="bg-surface-container-low p-8 border-l-4 border-outline-variant shadow-xl opacity-70">
                            <div class="flex justify-between items-start mb-6">
                                <div>
                                    <span class="text-primary font-black text-xs uppercase tracking-widest block mb-1">VETERAN_SNAKE</span>
                                    <span class="text-[9px] text-outline font-bold uppercase tracking-[0.2em]">REPORTE RECIBIDO // ENE 2024</span>
                                </div>
                                <div class="flex gap-1 text-secondary">
                                    ${[1, 2, 3, 4].map(() => `<span class="material-symbols-outlined text-sm" style="font-variation-settings: 'FILL' 1">star</span>`).join('')}
                                    <span class="material-symbols-outlined text-sm">star</span>
                                </div>
                            </div>
                            <p class="text-on-surface text-lg font-body italic leading-relaxed opacity-90">
                                "Construcción metálica robusta que aguanta cualquier castigo. Agrupamiento excepcional a 50 metros. Todo el personal de mi escuadra está rotando a este hardware."
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    `;
}

document.addEventListener("DOMContentLoaded", () => {
    loadArrivals();
    initSeasonDeals();
    loadCatalog();
    loadProductDetail();
});

// Escuchar actualizaciones de wishlist para refrescar visuales
window.addEventListener('wishlistUpdated', () => {
    const buttons = document.querySelectorAll('.group\\/wish[data-id]');
    buttons.forEach(btn => {
        const id = btn.getAttribute('data-id');
        const mainHeart = btn.querySelector('.main-heart');
        const brokenHeart = btn.querySelector('.broken-heart');

        if (typeof isInWishlist === 'function') {
            const isWished = isInWishlist(id);
            if (mainHeart) {
                mainHeart.style.fontVariationSettings = `'FILL' ${isWished ? 1 : 0}`;
                if (isWished) {
                    mainHeart.classList.add('group-hover/wish:hidden');
                } else {
                    mainHeart.classList.remove('group-hover/wish:hidden');
                }
            }
            if (brokenHeart) {
                if (isWished) {
                    brokenHeart.classList.add('group-hover/wish:block');
                } else {
                    brokenHeart.classList.remove('group-hover/wish:block');
                }
            }
        }
    });
});
