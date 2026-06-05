

/**
 * CONFIGURACIÓN GLOBAL Y EFECTOS TÁCTICOS - NEXUS AIRSOFT
 * Este script inicializa las configuraciones compartidas de Tailwind CSS en tiempo de ejecución,
 * gestiona la inyección asíncrona de los componentes comunes (navbar, footer), controla el
 * buscador global interactivo y sintetiza los efectos de audio táctico mediante la Web Audio API.
 */

let cachedProducts = null;
window.fetchNexusProducts = async function() {
    if (cachedProducts) return cachedProducts;
    try {
        const response = await fetch('data/productos.json');
        if (!response.ok) throw new Error('Network response was not ok');
        cachedProducts = await response.json();
        return cachedProducts;
    } catch (error) {
        console.error("Error al cargar productos del manifiesto:", error);
        return [];
    }
};

const tailwindConfig = {
    darkMode: "class",
    theme: {
        extend: {
            
            colors: {
                "primary-container": "#3d4430",
                "on-secondary-fixed": "#281800",
                "on-surface-variant": "#c6c7bd",
                "on-error": "#690005",
                "on-tertiary-container": "#ff9159",
                "secondary-fixed": "#ffddaf",
                "surface": "#121416",
                "on-secondary-container": "#d3b07d",
                "secondary-container": "#5b4219",
                "on-secondary": "#422c05",
                "tertiary-container": "#722c00",
                "surface-dim": "#121416",
                "on-primary-fixed-variant": "#424935",
                "tertiary": "#ffb693",
                "outline-variant": "#464840",
                "primary": "#c2caaf",
                "inverse-primary": "#5a614b",
                "on-background": "#e2e2e5",
                "error-container": "#93000a",
                "on-secondary-fixed-variant": "#5b4219",
                "surface-tint": "#c2caaf",
                "surface-variant": "#333537",
                "surface-container-highest": "#333537",
                "surface-container-lowest": "#0c0e10",
                "secondary-fixed-dim": "#e5c18c",
                "on-primary-fixed": "#171e0d",
                "inverse-surface": "#e2e2e5",
                "primary-fixed": "#dee6ca",
                "primary-fixed-dim": "#c2caaf",
                "on-error-container": "#ffdad6",
                "on-primary": "#2c3320",
                "surface-container-low": "#1a1c1e",
                "on-surface": "#e2e2e5",
                "surface-bright": "#37393b",
                "background": "#121416",
                "error": "#ffb4ab",
                "tertiary-fixed-dim": "#ffb693",
                "surface-container-high": "#282a2c",
                "on-primary-container": "#a9b197",
                "secondary": "#e5c18c",
                "on-tertiary-fixed-variant": "#7a3000",
                "outline": "#909188",
                "on-tertiary": "#561f00",
                "tertiary-fixed": "#ffdbcc",
                "surface-container": "#1e2022",
                "inverse-on-surface": "#2f3133",
                "on-tertiary-fixed": "#351000"
            },
            
            fontFamily: {
                "headline": ["Orbitron", "Space Grotesk", "sans-serif"],
                "body": ["JetBrains Mono", "Inter", "monospace"],
                "label": ["JetBrains Mono", "Inter", "monospace"]
            },
            
            borderRadius: { "DEFAULT": "0px", "lg": "0px", "xl": "0px", "full": "0px" },
        },
    },
};

if (typeof tailwind !== 'undefined') {
    tailwind.config = tailwindConfig;
}

/**
 * Inyecta un archivo HTML de componente (como la barra de navegación o el pie de página) en un elemento contenedor.
 * @param {string} containerId - ID del elemento destino en el DOM.
 * @param {string} filePath - Ruta del archivo HTML a inyectar.
 */
async function includeComponent(containerId, filePath) {
    const container = document.getElementById(containerId);
    if (!container) return;

    try {
        const response = await fetch(filePath);
        if (response.ok) {
            const html = await response.text();
            container.innerHTML = html;

            if (containerId === 'main-header' && typeof updateCartIcon === 'function') {
                updateCartIcon();
            }

            window.dispatchEvent(new CustomEvent('componentLoaded', { detail: { id: containerId } }));
        } else {
            console.error(`Status ${response.status}: ${filePath}`);
        }
    } catch (error) {
        console.error("Error crítico al cargar componente:", filePath, error);
        
        if (window.location.protocol === 'file:') {
            container.innerHTML = `<div class="bg-error-container text-on-error-container p-4 text-[10px] font-black uppercase text-center">[ ERROR: USE LIVE SERVER / LEVANTE UN SERVIDOR LOCAL ]</div>`;
        }
    }
}

/**
 * Muestra u oculta el modal de búsqueda global con efectos de transición y enfoque automático.
 * @param {boolean} show - True para abrir, False para cerrar el modal.
 */
function toggleSearchModal(show) {
    const modal = document.getElementById('search-modal');
    if (!modal) return;

    if (show) {
        modal.classList.remove('hidden');
        requestAnimationFrame(() => {
            modal.classList.add('is-active');
        });
        document.body.style.overflow = 'hidden'; 
        setTimeout(() => document.getElementById('search-input')?.focus(), 150); 
    } else {
        modal.classList.remove('is-active');
        setTimeout(() => {
            if (!modal.classList.contains('is-active')) {
                modal.classList.add('hidden');
            }
        }, 400); 
        document.body.style.overflow = ''; 
    }
}

/**
 * Procesa el envío del formulario de búsqueda y redirige al catálogo aplicando la consulta como parámetro GET.
 * @param {Event} event - Evento onSubmit del formulario.
 */
function performSearch(event) {
    event.preventDefault();
    const query = document.getElementById('search-input').value.trim();
    if (query) {
        window.location.href = `catalogo.html?q=${encodeURIComponent(query)}`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    
    includeComponent('main-header', 'components/navbar.html');
    includeComponent('main-footer', 'components/footer.html');

    if (!document.querySelector('script[src*="wishlist.js"]')) {
        const ws = document.createElement("script");
        ws.src = "assets/js/wishlist.js";
        ws.defer = true;
        document.head.appendChild(ws);
    }

    if (!document.querySelector('script[src*="transitions.js"]')) {
        const tr = document.createElement("script");
        tr.src = "assets/js/transitions.js";
        tr.defer = true;
        document.head.appendChild(tr);
    }

    const handleScroll = () => {
        const nav = document.querySelector('nav');
        if (nav) {
            if (window.scrollY > 40) {
                nav.classList.add('header-scrolled');
            } else {
                nav.classList.remove('header-scrolled');
            }
        }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll(); 
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleSearchModal(false);
});

/**
 * Sintetizador digital de efectos de sonido en tiempo real.
 * No requiere la descarga de archivos de audio adicionales.
 */
const tacticalAudio = {
    ctx: null,
    
    init() {
        if (this.ctx) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    },
    /**
     * Genera un pulso sonoro rápido (pitido) mediante un oscilador de onda senoidal y una rampa de volumen exponencial.
     * @param {number} freq - Frecuencia en Hertz (Hz) del pitido.
     * @param {number} duration - Duración en segundos.
     * @param {number} volume - Volumen máximo (0 a 1).
     */
    playBeep(freq, duration, volume) {
        try {
            this.init();
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            
            const osc = this.ctx.createOscillator();
            const gainNode = this.ctx.createGain();
            
            osc.connect(gainNode);
            gainNode.connect(this.ctx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gainNode.gain.setValueAtTime(volume, this.ctx.currentTime);
            
            gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
            
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    
    document.addEventListener('mouseover', (e) => {
        const target = e.target.closest('a, button, select, input[type="checkbox"], input[type="range"], .cursor-pointer');
        if (target) {
            tacticalAudio.playBeep(2200, 0.03, 0.004);
        }
    });

    document.addEventListener('click', (e) => {
        const target = e.target.closest('a, button, select, .cursor-pointer');
        if (target) {
            tacticalAudio.playBeep(200, 0.05, 0.03);
            setTimeout(() => {
                tacticalAudio.playBeep(150, 0.04, 0.02);
            }, 30);
        }
    });
});
