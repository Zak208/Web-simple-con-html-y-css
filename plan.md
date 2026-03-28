# Plan de Desarrollo Actualizado: Nexus Airsoft Store

## Objetivos Confirmados
1.  **Tecnología**: HTML Puro + CSS (Tailwind profesional) + JS Vanila.
2.  **Gestión de Productos**: Base de datos local en un archivo `productos.json`.
3.  **Funcionalidad**: Carrito de compras completamente operativo (usando `localStorage`).
4.  **Escalabilidad**: Carga rápida mediante optimización de activos y estructura de datos eficiente.

---

## 🏗️ Nueva Estructura de Archivos (Pura y Organizada)

```text
tienda/
├── index.html              # Página principal (Home)
├── catalogo.html           # Vista general de armas/productos
├── producto.html           # Plantilla dinámica para detalle de producto
├── carrito.html            # Resumen de compra
├── assets/
│   ├── css/
│   │   └── style.css       # Estilos globales y Tailwind (compilado)
│   ├── js/
│   │   ├── main.js         # Lógica global e inyección de Navbar/Footer
│   │   ├── cart.js         # Gestión del carrito (añadir, quitar, persistencia)
│   │   └── products.js     # Carga de productos desde el JSON y renderizado
│   └── img/                # Carpeta central para todas las fotos
├── data/
│   └── productos.json      # TU BASE DE DATOS de productos (precio, nombre, img, etc.)
└── plan.md                 # Este documento
```

---

## 🛠️ Fases de Implementación (Actualizadas)

### Fase 1: Limpieza e Infraestructura de Datos
*   Moveremos los archivos HTML actuales a la raíz con nombres claros.
*   **Creación del `productos.json`**: Definiremos el formato para tus 20+ productos (ID, Nombre, Categoría, Precio, Imagen, Descripción).

### Fase 2: El "Corazón" de la Tienda (`products.js`)
*   Programaremos el script que lee el JSON.
*   En `catalogo.html`, los productos se generarán automáticamente. ¡Si añades un producto al JSON, aparecerá en la web sin tocar el HTML!

### Fase 3: Carrito de Compra Inteligente (`cart.js`)
*   Implementaremos las funciones `agregarAlCarrito()`, `eliminarDelCarrito()` y `actualizarContador()`.
*   Usaremos **LocalStorage** para que si el cliente cierra la pestaña o cambia de página, sus productos sigan ahí.

### Fase 4: Componentes Reutilizables (Navbar y Footer)
*   Como es "HTML Puro", usaremos un pequeño script en `main.js` para cargar la Navbar y el Footer en todas las páginas. Así, si quieres cambiar un enlace de la cabecera, solo lo cambias en UN sitio y se actualiza en toda la web.

### Fase 5: Estilo Táctico y Rendimiento
*   Extraeremos todo el CSS embebido de los archivos originales para crear un `style.css` ligero y rápido.

---

## ❓ Última Duda para el JSON
Para crear el `productos.json` perfecto: 
**¿Qué datos quieres que tenga cada producto además de Nombre, Precio e Imagen?** 
(Ejemplo: ¿Categoría (Fusil/Pistola)?, ¿Marca?, ¿Potencia en FPS?, ¿Peso?, ¿Descripción corta?).

---

**¿Empezamos creando el `productos.json` y la estructura de carpetas?**
