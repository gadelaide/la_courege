import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config = {
    // Chemin racine du backend (absolu)
    root: path.resolve(__dirname, '..'),

    // Chemin vers la base de données SQLite
    dbPath: path.resolve(__dirname, '../db/database.sqlite'),

    // Chemin vers le dossier d'uploads
    uploadsPath: path.resolve(__dirname, '../uploads'),

    // Limite de stockage (4 MB ici)
    maxStorageBytes: 4 * 1024 * 1024 * 1024 * 1024,

    // Port du serveur
    port: process.env.PORT || 3000
};

export default config;