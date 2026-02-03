import db from '../db/db.js';

export const getAll = (req, res) => {
    try {
        const announcements = db.prepare(`
      SELECT a.*, (u.first_name || ' ' || u.last_name) as author_name 
      FROM announcements a
      LEFT JOIN users u ON a.posted_by = u.id
      ORDER BY a.date_posted DESC
    `).all();

        res.json({
            success: true,
            data: announcements
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des annonces:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur lors de la récupération des annonces.'
        });
    }
};

export const getOne = (req, res) => {
    const { id } = req.params;
    try {
        const announcement = db.prepare(`
      SELECT a.*, (u.first_name || ' ' || u.last_name) as author_name 
      FROM announcements a
      LEFT JOIN users u ON a.posted_by = u.id
      WHERE a.id = ?
    `).get(id);

        if (!announcement) {
            return res.status(404).json({ success: false, message: 'Annonce non trouvée.' });
        }

        res.json({ success: true, data: announcement });
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'annonce:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const create = (req, res) => {
    const { title, content, posted_by } = req.body;

    if (!title || !content || !posted_by) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const result = db.prepare(`
      INSERT INTO announcements (title, content, date_posted, posted_by)
      VALUES (?, ?, datetime('now'), ?)
    `).run(title, content, posted_by);

        res.json({ success: true, id: result.lastInsertRowid });
    } catch (error) {
        console.error('Erreur lors de l\'ajout de l\'annonce:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const update = (req, res) => {
    const { id, title, content, user_id } = req.body;

    if (!id || !title || !content || !user_id) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const announcement = db.prepare('SELECT posted_by FROM announcements WHERE id = ?').get(id);
        if (!announcement) {
            return res.status(404).json({ success: false, message: 'Annonce non trouvée.' });
        }

        if (announcement.posted_by != user_id) {
            return res.status(403).json({ success: false, message: 'Non autorisé.' });
        }

        db.prepare('UPDATE announcements SET title = ?, content = ? WHERE id = ?').run(title, content, id);
        res.json({ success: true });
    } catch (error) {
        console.error('Erreur lors de la mise à jour:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const remove = (req, res) => {
    const { id, user_id } = req.body;

    if (!id || !user_id) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const announcement = db.prepare('SELECT posted_by FROM announcements WHERE id = ?').get(id);
        if (!announcement) {
            return res.status(404).json({ success: false, message: 'Annonce non trouvée.' });
        }

        if (announcement.posted_by != user_id) {
            return res.status(403).json({ success: false, message: 'Non autorisé.' });
        }

        db.prepare('DELETE FROM announcements WHERE id = ?').run(id);
        res.json({ success: true });
    } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};
