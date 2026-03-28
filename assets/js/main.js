/* assets/js/main.js */

// Cargar Font Awesome
const fa = document.createElement('link');
fa.rel = 'stylesheet';
fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css';
document.head.appendChild(fa);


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
                "headline": ["Space Grotesk"],
                "body": ["Inter"],
                "label": ["Inter"]
            },
            borderRadius: { "DEFAULT": "0px", "lg": "0px", "xl": "0px", "full": "0px" },
        },
    },
};

if (typeof tailwind !== 'undefined') {
    tailwind.config = tailwindConfig;
}

// Inyectar componentes
// Inyectar componentes
async function includeComponent(containerId, filePath) {
    const container = document.getElementById(containerId);
    if (!container) return;

    try {
        const response = await fetch(filePath);
        if (response.ok) {
            const html = await response.text();
            container.innerHTML = html;
            
            // Forzar actualización de componentes si es necesario
            if (containerId === 'main-header' && typeof updateCartIcon === 'function') {
                updateCartIcon();
            }
            
            // Notificar que se ha cargado un componente
            window.dispatchEvent(new CustomEvent('componentLoaded', { detail: { id: containerId } }));
        } else {
            console.error(`Status ${response.status}: ${filePath}`);
        }
    } catch (error) {
        console.error("Error crítico al cargar componente:", filePath, error);
        // Fallback básico si falla el fetch (ej. protocolo file:)
        if (window.location.protocol === 'file:') {
            container.innerHTML = `<div class="bg-error-container text-on-error-container p-4 text-[10px] font-black uppercase text-center">[ ERROR: USE LIVE SERVER ]</div>`;
        }
    }
}

// Lógica de Búsqueda
function toggleSearchModal(show) {
    const modal = document.getElementById('search-modal');
    if (!modal) return;

    if (show) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        setTimeout(() => document.getElementById('search-input')?.focus(), 100);
    } else {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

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

    // Cargar Wishlist globalmente
    if (!document.querySelector('script[src*="wishlist.js"]')) {
        const ws = document.createElement("script");
        ws.src = "assets/js/wishlist.js";
        ws.defer = true;
        document.head.appendChild(ws);
    }
});

// Cerrar modal con ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleSearchModal(false);
});
