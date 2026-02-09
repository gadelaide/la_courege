import db from '../db/db.js';

export const getAll = (req, res) => {
    try {
        const procedures = db.prepare(`
            SELECT p.*, u.first_name || ' ' || u.last_name as author_name,
            SUBSTR(p.description, 1, 100) || CASE WHEN LENGTH(p.description) > 100 THEN '...' ELSE '' END as short_description
            FROM procedures p
            LEFT JOIN users u ON p.created_by = u.id
            ORDER BY p.title ASC
        `).all();

        res.json({
            success: true,
            data: procedures
        });
    } catch (error) {
        console.error('Erreur getAll procedures:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const getOne = (req, res) => {
    const { id } = req.params;
    try {
        const procedure = db.prepare(`
            SELECT p.*, u.first_name || ' ' || u.last_name as author_name,
            SUBSTR(p.description, 1, 100) || CASE WHEN LENGTH(p.description) > 100 THEN '...' ELSE '' END as short_description
            FROM procedures p
            LEFT JOIN users u ON p.created_by = u.id
            WHERE p.id = ?
        `).get(id);

        if (!procedure) {
            return res.status(404).json({ success: false, message: 'Procédure non trouvée.' });
        }

        res.json({
            success: true,
            data: procedure
        });
    } catch (error) {
        console.error('Erreur getOne procedure:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const create = (req, res) => {
    const { title, description, created_by } = req.body;

    if (!title || !description || !created_by) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const result = db.prepare(`
            INSERT INTO procedures (title, description, created_by)
            VALUES (?, ?, ?)
        `).run(title, description, created_by);

        const newProcedure = db.prepare('SELECT * FROM procedures WHERE id = ?').get(result.lastInsertRowid);
        res.json({ success: true, message: 'Procédure créée avec succès.', data: newProcedure });
    } catch (error) {
        console.error('Erreur create procedure:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const update = (req, res) => {
    const { id, title, description, user_id } = req.body;

    if (!id || !title || !description || !user_id) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const procedure = db.prepare('SELECT created_by FROM procedures WHERE id = ?').get(id);
        if (!procedure) return res.status(404).json({ success: false, message: 'Procédure non trouvée.' });

        const user = db.prepare('SELECT role FROM users WHERE id = ?').get(user_id);
        const isAdmin = user && user.role === 'admin';

        // Seul l'auteur ou un admin peut modifier
        if (procedure.created_by != user_id && !isAdmin) {
            return res.status(403).json({ success: false, message: 'Non autorisé.' });
        }

        db.prepare(`
            UPDATE procedures 
            SET title = ?, description = ?
            WHERE id = ?
        `).run(title, description, id);

        const updated = db.prepare('SELECT * FROM procedures WHERE id = ?').get(id);
        res.json({ success: true, message: 'Procédure mise à jour.', data: updated });
    } catch (error) {
        console.error('Erreur update procedure:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const remove = (req, res) => {
    const { id, user_id } = req.body;

    if (!id || !user_id) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const procedure = db.prepare('SELECT created_by FROM procedures WHERE id = ?').get(id);
        if (!procedure) return res.status(404).json({ success: false, message: 'Procédure non trouvée.' });

        const user = db.prepare('SELECT role FROM users WHERE id = ?').get(user_id);
        const isAdmin = user && user.role === 'admin';

        if (procedure.created_by != user_id && !isAdmin) {
            return res.status(403).json({ success: false, message: 'Non autorisé.' });
        }

        db.prepare('DELETE FROM procedures WHERE id = ?').run(id);
        res.json({ success: true, message: 'Procédure supprimée.' });
    } catch (error) {
        console.error('Erreur delete procedure:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};
