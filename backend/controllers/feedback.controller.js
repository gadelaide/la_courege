import db from '../db/db.js';

export const send = (req, res) => {
    const { user_id, message, platform, type } = req.body;

    if (!message) {
        return res.status(400).json({ success: false, message: 'Le message est requis.' });
    }

    try {
        const result = db.prepare(`
            INSERT INTO feedback (user_id, message, platform, type)
            VALUES (?, ?, ?, ?)
        `).run(user_id || null, message, platform || null, type || 'general');

        res.json({
            success: true,
            message: 'Feedback envoyé avec succès.',
            id: result.lastInsertRowid
        });
    } catch (error) {
        console.error('Erreur lors de l\'envoi du feedback:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const getAll = (req, res) => {
    try {
        const feedbacks = db.prepare(`
            SELECT f.*, u.pseudo, (u.first_name || ' ' || u.last_name) as user_full_name
            FROM feedback f
            LEFT JOIN users u ON f.user_id = u.id
            ORDER BY f.created_at DESC
        `).all();

        res.json({
            success: true,
            data: feedbacks
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des feedbacks:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};
