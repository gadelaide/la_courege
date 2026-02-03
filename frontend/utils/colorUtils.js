/**
 * Convertit un entier décimal (comme celui stocké en BDD) en chaîne hexadécimale CSS.
 * @param {number} decimal L'entier représentant la couleur (ex: 16711680 pour #FF0000)
 * @returns {string} La chaîne hexadécimale avec le préfixe '#' (ex: '#FF0000')
 */
export const decimalToHex = (decimal) => {
    if (typeof decimal !== 'number' || decimal < 0) {
        // Retourne une couleur par défaut si la valeur est invalide ou manquante
        return '#1e88e5'; 
    }

    let hex = decimal.toString(16);
    
    // Assure un padding à 6 caractères pour le format RRGGBB
    while (hex.length < 6) {
        hex = '0' + hex;
    }

    return `#${hex.toUpperCase()}`;
};

/**
 * Convertit une chaîne hexadécimale CSS en entier décimal pour le stockage en BDD.
 * @param {string} hex La chaîne hexadécimale (ex: '#FF0000' ou 'FF0000')
 * @returns {number} L'entier décimal (ex: 16711680)
 */
export const hexToDecimal = (hex) => {
    // Supprime le '#' si présent
    const cleanHex = hex.startsWith('#') ? hex.substring(1) : hex;
    
    // Parse la chaîne hexadécimale en entier décimal
    return parseInt(cleanHex, 16);
};
