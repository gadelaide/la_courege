import db from '../db/db.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import config from '../config/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure upload directory exists
const uploadDir = config.uploadsPath;
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'doc-' + uniqueSuffix + path.extname(file.originalname));
    }
});

export const uploadMiddleware = multer({ storage: storage });



// --- STORAGE ---

export const getStorageInfo = (req, res) => {
    try {
        const result = db.prepare('SELECT SUM(file_size) as total_size FROM documents').get();
        const totalUsed = result.total_size || 0;

        res.json({
            success: true,
            data: {
                used: totalUsed,
                max: config.maxStorageBytes
            }
        });
    } catch (error) {
        console.error('Erreur getStorageInfo:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

// --- CATEGORIES ---

export const getAllCategories = (req, res) => {
    try {
        const categories = db.prepare(`
            SELECT c.*, 
            (SELECT COUNT(*) FROM documents d WHERE d.category_id = c.id) as document_count
            FROM document_categories c
            ORDER BY c.name ASC
        `).all();
        res.json({ success: true, data: categories });
    } catch (error) {
        console.error('Erreur getAllCategories:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const createCategory = (req, res) => {
    const { name, color, icon } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Nom manquant.' });
    try {
        db.prepare('INSERT INTO document_categories (name, color, icon) VALUES (?, ?, ?)').run(name, color || '#3498db', icon || 'file');
        res.json({ success: true, message: 'Catégorie créée.' });
    } catch (error) {
        console.error('Erreur createCategory:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const updateCategory = (req, res) => {
    const { id, name, color, icon } = req.body;
    if (!id || !name) return res.status(400).json({ success: false, message: 'Données manquantes.' });
    try {
        db.prepare('UPDATE document_categories SET name = ?, color = ?, icon = ? WHERE id = ?').run(name, color, icon, id);
        res.json({ success: true, message: 'Catégorie mise à jour.' });
    } catch (error) {
        console.error('Erreur updateCategory:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const removeCategory = (req, res) => {
    const { id } = req.body;
    if (!id) return res.status(400).json({ success: false, message: 'ID manquant.' });
    try {
        // Vérifier si la catégorie est vide
        const count = db.prepare('SELECT COUNT(*) as count FROM documents WHERE category_id = ?').get(id).count;
        if (count > 0) {
            return res.status(400).json({ success: false, message: 'Impossible de supprimer une catégorie contenant des documents.' });
        }
        db.prepare('DELETE FROM document_categories WHERE id = ?').run(id);
        res.json({ success: true, message: 'Catégorie supprimée.' });
    } catch (error) {
        console.error('Erreur removeCategory:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

// --- DOCUMENTS ---

export const getAllDocuments = (req, res) => {
    try {
        const documents = db.prepare(`
            SELECT d.*, u.first_name || ' ' || u.last_name as author_name
            FROM documents d
            LEFT JOIN users u ON d.uploaded_by = u.id
            ORDER BY d.uploaded_at DESC
        `).all();
        res.json({ success: true, data: documents });
    } catch (error) {
        console.error('Erreur getAllDocuments:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const uploadDocument = (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, message: 'Fichier manquant.' });

    const { category_id, user_id } = req.body;
    if (!category_id || !user_id) {
        // supprimer le fichier si données manquantes
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ success: false, message: 'Catégorie ou utilisateur manquant.' });
    }

    try {
        // Vérification de limite de stockage
        const currentStorage = db.prepare('SELECT SUM(file_size) as total_size FROM documents').get();
        const totalUsed = (currentStorage.total_size || 0);

        if (totalUsed + req.file.size > config.maxStorageBytes) {
            fs.unlinkSync(req.file.path);
            return res.status(400).json({
                success: false,
                message: 'Espace de stockage insuffisant. Veuillez libérer de l\'espace.'
            });
        }

        const result = db.prepare(`
            INSERT INTO documents (
                category_id, original_filename, storage_filename, 
                file_extension, file_size, mime_type, 
                uploaded_by, storage_path
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            category_id,
            req.file.originalname,
            req.file.filename,
            path.extname(req.file.originalname).substring(1),
            req.file.size,
            req.file.mimetype,
            user_id,
            // Stocker le chemin relatif par rapport à la racine du projet ou dossier uploads
            // Ici on stocke 'uploads/filename' pour être clair
            path.join('uploads', req.file.filename)
        );

        res.json({ success: true, message: 'Document uploadé.', id: result.lastInsertRowid });
    } catch (error) {
        console.error('Erreur uploadDocument:', error);
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const downloadDocument = (req, res) => {
    const { id } = req.query;
    if (!id) return res.status(400).json({ success: false, message: 'ID manquant.' });

    try {
        const document = db.prepare('SELECT * FROM documents WHERE id = ?').get(id);
        if (!document) return res.status(404).json({ success: false, message: 'Document non trouvé.' });

        // --- CORRECTION DE ROBUSTESSE ET CHEMINS RELATIFS ---
        let filePath;

        // Si le chemin stocké est absolu (vieux format), on essaie de l'utiliser si le fichier existe
        if (path.isAbsolute(document.storage_path) && fs.existsSync(document.storage_path)) {
            filePath = document.storage_path;
        } else {
            // Sinon, on considère que c'est un chemin relatif (nouveau format)
            // On le concatène avec la racine du backend définie dans la config
            filePath = path.resolve(config.root, document.storage_path);
        }

        if (!fs.existsSync(filePath)) {
            // Tentative de fallback sur uploadsPath + filename si le chemin stocké ne marche pas
            const listPaths = [
                path.join(config.uploadsPath, document.storage_filename),
                path.join(config.root, 'uploads', document.storage_filename)
            ];

            for (const p of listPaths) {
                if (fs.existsSync(p)) {
                    filePath = p;
                    break;
                }
            }

            if (!fs.existsSync(filePath)) {
                return res.status(404).json({ success: false, message: 'Fichier physique non trouvé.' });
            }
        }

        res.download(filePath, document.original_filename);
        // --------------------------------
    } catch (error) {
        console.error('Erreur downloadDocument:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const updateDocument = (req, res) => {
    const { id, original_filename, category_id } = req.body;

    if (!id) return res.status(400).json({ success: false, message: 'ID manquant.' });
    if (!original_filename && !category_id) return res.status(400).json({ success: false, message: 'Aucune donnée à mettre à jour.' });

    try {
        let sql = 'UPDATE documents SET ';
        const params = [];
        const updates = [];

        if (original_filename) {
            updates.push('original_filename = ?');
            params.push(original_filename);
        }

        if (category_id) {
            updates.push('category_id = ?');
            params.push(category_id);
        }

        sql += updates.join(', ');
        sql += ' WHERE id = ?';
        params.push(id);

        db.prepare(sql).run(...params);
        res.json({ success: true, message: 'Document mis à jour.' });
    } catch (error) {
        console.error('Erreur updateDocument:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const removeDocument = (req, res) => {
    const { id } = req.body;
    if (!id) return res.status(400).json({ success: false, message: 'ID manquant.' });

    try {
        const document = db.prepare('SELECT storage_path FROM documents WHERE id = ?').get(id);
        if (!document) return res.status(404).json({ success: false, message: 'Document non trouvé.' });

        let filePath = document.storage_path;
        if (!path.isAbsolute(filePath)) {
            filePath = path.resolve(config.root, filePath);
        }

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        db.prepare('DELETE FROM documents WHERE id = ?').run(id);
        res.json({ success: true, message: 'Document supprimé.' });
    } catch (error) {
        console.error('Erreur removeDocument:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};
