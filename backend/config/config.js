import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const config = {
    // Chemin vers la base de données SQLite
    // Utilisation de backend/db/database.sqlite comme demandé par l'utilisateur
    dbPath: path.resolve(__dirname, '../db/database.sqlite'),
    // Chemin vers le dossier d'uploads
    uploadsPath: path.resolve(__dirname, '../uploads'),
    maxStorageBytes: 4 * 1024 * 1024, //10 * 1024 * 1024 * 1024, // 10 GB
    port: process.env.PORT || 3000
};

export default config;
