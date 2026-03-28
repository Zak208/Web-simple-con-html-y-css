document.addEventListener('DOMContentLoaded', () => {
    // Aplicar animación de entrada a la página
    document.body.classList.add('page-enter');

    // Interceptar clics en enlaces internos para animación de salida
    const links = document.querySelectorAll('a');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const target = this.getAttribute('href');
            
            // Si es un enlace interno y no es un ancla (#)
            if (target && target.indexOf('#') !== 0 && target.indexOf('http') !== 0 && target.indexOf('mailto') !== 0 && target.indexOf('tel') !== 0) {
                e.preventDefault(); // Detener la navegación instantánea
                
                // Aplicar clase de salida
                document.body.classList.remove('page-enter');
                document.body.classList.add('page-exit');
                
                // Esperar a que termine la animación antes de navegar (400ms = coincide con la duración en CSS)
                setTimeout(() => {
                    window.location.href = target;
                }, 400); 
            }
        });
    });
});
