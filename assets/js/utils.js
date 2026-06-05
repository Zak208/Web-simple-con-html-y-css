

/**
 * UTILIDADES COMPARTIDAS - NEXUS AIRSOFT
 * Este archivo centraliza funciones comunes utilizadas en toda la aplicación
 * para evitar la duplicación de código y mejorar la mantenibilidad.
 */

/**
 * Normaliza una cadena de texto eliminando tildes y convirtiendo a minúsculas.
 * Útil para búsquedas y comparaciones insensibles a mayúsculas y acentos.
 * @param {string} str - La cadena de texto original.
 * @returns {string} - La cadena normalizada.
 */
function normalizeText(str) {
    if (!str) return '';
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/**
 * Formatea un número como precio en euros con dos decimales.
 * @param {number} amount - La cantidad numérica a formatear.
 * @returns {string} - El precio formateado (ej. "199.99€").
 */
function formatCurrency(amount) {
    if (typeof amount !== 'number') return '0.00€';
    return amount.toFixed(2) + '€';
}
