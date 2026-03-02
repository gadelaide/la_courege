import db from '../db/db.js';
import { sendPushNotifications } from '../services/notification.service.js';

export const getAnnouncements = (req, res) => {
    const { user_id } = req.query;
    try {
        let query;
        let announcements;
        if (user_id) {
            query = `
                SELECT a.*, u.pseudo, u.user_color, u.first_name, u.last_name,
                       (CASE WHEN ura.announcement_id IS NOT NULL THEN 1 ELSE 0 END) AS is_read
                FROM announcements a 
                JOIN users u ON a.posted_by = u.id 
                LEFT JOIN user_read_announcements ura ON a.id = ura.announcement_id AND ura.user_id = ?
                ORDER BY a.date_posted DESC
            `;
            announcements = db.prepare(query).all(user_id);
        } else {
            query = `
                SELECT a.*, u.pseudo, u.user_color, u.first_name, u.last_name, 0 AS is_read
                FROM announcements a 
                JOIN users u ON a.posted_by = u.id 
                ORDER BY a.date_posted DESC
            `;
            announcements = db.prepare(query).all();
        }
        res.json({ success: true, data: announcements });
    } catch (error) {
        console.error('Error fetching announcements:', error);
        res.status(500).json({ success: false, message: 'Erreur lors de la récupération des annonces.' });
    }
};

export const getOne = (req, res) => {
    const { id } = req.params;
    try {
        const announcement = db.prepare(`
            SELECT a.*, u.pseudo, u.user_color, u.first_name, u.last_name 
            FROM announcements a 
            JOIN users u ON a.posted_by = u.id 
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

export const createAnnouncement = (req, res) => {
    // Note: frontend might be sending author_id or posted_by, check consistency
    // Based on previous code, it used posted_by.
    const { title, content, posted_by } = req.body;

    if (!title || !content || !posted_by) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const result = db.prepare('INSERT INTO announcements (posted_by, title, content, date_posted) VALUES (?, ?, ?, ?)')
            .run(posted_by, title, content, new Date().toISOString());

        const newAnnouncement = db.prepare(`
            SELECT a.*, u.pseudo, u.user_color, u.first_name, u.last_name 
            FROM announcements a 
            JOIN users u ON a.posted_by = u.id 
            WHERE a.id = ?
        `).get(result.lastInsertRowid);

        // --- NOTIFICATIONS PUSH ---
        try {
            const recipients = db.prepare('SELECT push_token FROM users WHERE id != ? AND notify_announcements = 1 AND push_token IS NOT NULL').all(posted_by);
            if (recipients.length > 0) {
                const tokens = recipients.map(r => r.push_token);
                sendPushNotifications(
                    tokens,
                    `📢 Nouvelle annonce : ${title}`,
                    content.length > 50 ? content.substring(0, 50) + '...' : content,
                    { type: 'announcement', id: newAnnouncement.id }
                );
            }
        } catch (notifError) {
            console.error('Error sending announcement push:', notifError);
        }
        // -------------------------

        res.json({ success: true, message: 'Annonce créée.', data: newAnnouncement });
    } catch (error) {
        console.error('Error creating announcement:', error);
        res.status(500).json({ success: false, message: 'Erreur lors de la création de l\'annonce.' });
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
