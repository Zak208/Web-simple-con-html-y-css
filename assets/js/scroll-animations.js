
/**
 * MOTOR DE INTERFAZ TÁCTICA NEXUS
 * Controla la interactividad avanzada en la interfaz:
 * 1. Efecto de inclinación tridimensional (Tilt 3D) al pasar el cursor sobre las tarjetas de producto.
 * 2. Iluminación interactiva (Glow) de coordenadas en los fondos con rejilla blueprint.
 * 3. Contadores numéricos progresivos animados (Estadísticas tácticas).
 * 4. Revelación gradual de componentes en pantalla al hacer scroll mediante IntersectionObserver.
 */
(function() {
    
    document.documentElement.style.cursor = 'auto';
    const cleanCursor = () => {
        document.getElementById('nexus-pro-reticle')?.remove();
        document.getElementById('nexus-cursor-animations')?.remove();
    };
    cleanCursor();
    document.addEventListener('DOMContentLoaded', cleanCursor);

    /**
     * Inicializa el efecto de inclinación 3D y brillo en las tarjetas que tienen la clase '.tilt-3d'.
     * Calcula la posición relativa del ratón respecto al centro del elemento y define variables CSS dinámicas.
     */
    function initTiltEffect() {
        
        document.addEventListener('mousemove', (e) => {
            const card = e.target.closest('.tilt-3d');
            if (!card) return;

            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; 
            const y = e.clientY - rect.top;  

            const px = (x / rect.width) - 0.5;
            const py = (y / rect.height) - 0.5;

            const tiltX = -(py * 15).toFixed(2);
            const tiltY = (px * 15).toFixed(2);

            const mx = ((px + 0.5) * 100).toFixed(2);
            const my = ((py + 0.5) * 100).toFixed(2);

            card.style.setProperty('--rotate-x', `${tiltX}deg`);
            card.style.setProperty('--rotate-y', `${tiltY}deg`);
            card.style.setProperty('--mx', `${mx}%`);
            card.style.setProperty('--my', `${my}%`);
        });

        document.addEventListener('mouseout', (e) => {
            const card = e.target.closest('.tilt-3d');
            
            if (card && !card.contains(e.relatedTarget)) {
                card.style.setProperty('--rotate-x', '0deg');
                card.style.setProperty('--rotate-y', '0deg');
                card.style.setProperty('--mx', '50%');
                card.style.setProperty('--my', '50%');
            }
        });
    }

    /**
     * Inicializa la iluminación en tiempo real de la rejilla blueprint técnica al pasar el ratón.
     */
    function initGridGlow() {
        document.addEventListener('mousemove', (e) => {
            const grid = e.target.closest('.blueprint-pattern, .blueprint-pattern-fine');
            if (!grid) return;

            const rect = grid.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            grid.style.setProperty('--grid-x', `${x}px`);
            grid.style.setProperty('--grid-y', `${y}px`);
        });
    }

    /**
     * Incrementa progresivamente los números estadísticos cuando el contenedor entra en la pantalla visible.
     */
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const targetVal = parseInt(el.getAttribute('data-target') || '0', 10);
                let currentVal = 0;
                const duration = 1500; 
                const frameDuration = 1000 / 60; 
                const totalFrames = Math.round(duration / frameDuration);
                let frame = 0;

                const easeOutQuad = (t) => t * (2 - t);

                const animate = () => {
                    frame++;
                    const progress = easeOutQuad(frame / totalFrames);
                    const value = Math.round(targetVal * progress);
                    el.innerText = value;

                    if (frame < totalFrames) {
                        requestAnimationFrame(animate);
                    } else {
                        el.innerText = targetVal; 
                    }
                };

                animate();
                statsObserver.unobserve(el); 
            }
        });
    }, { threshold: 0.1 });

    const initAll = () => {
        initTiltEffect();
        initGridGlow();
        document.querySelectorAll('.stat-number').forEach(el => statsObserver.observe(el));
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAll);
    } else {
        initAll();
    }

    /**
     * IntersectionObserver que activa la revelación gradual de bloques agregando la clase '.is-visible'
     * cuando los elementos con efectos de scroll entran al campo visual.
     */
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    });

    /**
     * Función global para actualizar y registrar la observación de elementos dinámicos
     * (útil tras cargar layouts por AJAX o componentes inyectados dinámicamente).
     */
    window.refreshScrollAnimations = () => {
        
        document.querySelectorAll('.reveal-3d, .reveal-3d-left, .reveal-3d-right, .reveal-tactical, .animate-on-scroll, .reveal-cascade').forEach(el => observer.observe(el));
        
        document.querySelectorAll('.stat-number').forEach(el => statsObserver.observe(el));
    };

    window.addEventListener('load', window.refreshScrollAnimations);
    window.addEventListener('componentLoaded', window.refreshScrollAnimations);
})();

