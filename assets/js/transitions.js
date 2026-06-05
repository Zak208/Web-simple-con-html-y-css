

/**
 * MOTOR DE TRANSICIONES ENTRE PÁGINAS DE NEXUS
 * Este módulo se ejecuta de forma autónoma (IIFE) para controlar las transiciones fluidas de entrada
 * y salida entre las distintas páginas del sitio web, evitando cortes visuales bruscos.
 */
(function() {
    /**
     * Inicializa las animaciones de transición interceptando la navegación estándar.
     */
    function initTransitions() {

        document.body.classList.add('page-enter');

        document.addEventListener('click', function(e) {
            
            const link = e.target.closest('a');
            if (!link) return;
            
            const target = link.getAttribute('href');

            if (target && 
                target.indexOf('#') !== 0 && 
                target.indexOf('http') !== 0 && 
                target.indexOf('javascript:') !== 0 &&
                target.indexOf('mailto:') !== 0 && 
                target.indexOf('tel:') !== 0 && 
                !link.hasAttribute('download') && 
                link.getAttribute('target') !== '_blank') {

                e.preventDefault();

                document.body.classList.remove('page-enter');
                document.body.classList.add('page-exit');

                setTimeout(() => {
                    window.location.href = target;
                }, 400); 
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTransitions);
    } else {
        initTransitions();
    }
})();

