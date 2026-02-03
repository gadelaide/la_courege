import db from '../db/db.js';

export const getMessages = (req, res) => {
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    try {
        const messages = db.prepare(`
            SELECT m.*, u.pseudo, u.user_color, u.first_name, u.last_name
            FROM messages m
            JOIN users u ON m.author_id = u.id
            ORDER BY m.created_at DESC
            LIMIT ? OFFSET ?
        `).all(limit, offset);

        // On renvoie les messages (le frontend les inversera si besoin ou utilisera inverted sur FlatList)
        res.json({ success: true, data: messages });
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ success: false, message: 'Erreur lors de la récupération des messages.' });
    }
};

export const createMessage = (messageData) => {
    const { author_id, content } = messageData;
    try {
        const info = db.prepare('INSERT INTO messages (author_id, content, created_at) VALUES (?, ?, ?)')
            .run(author_id, content, new Date().toISOString());

        // Récupérer le message inséré avec les infos utilisateur pour le broadcast
        const newMessage = db.prepare(`
            SELECT m.*, u.pseudo, u.user_color, u.first_name, u.last_name
            FROM messages m
            JOIN users u ON m.author_id = u.id
            WHERE m.id = ?
        `).get(info.lastInsertRowid);

        return newMessage;
    } catch (error) {
        console.error('Error saving message:', error);
        throw error;
    }
};
