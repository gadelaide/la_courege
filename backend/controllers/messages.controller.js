import db from '../db/db.js';

export const getMessages = (req, res) => {
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    try {
        const messages = db.prepare(`
            SELECT 
                m.*, 
                u.pseudo, u.user_color, u.first_name, u.last_name,
                parent.content as reply_content,
                parent.author_id as reply_author_id,
                pu.first_name as reply_author_first_name,
                pu.last_name as reply_author_last_name
            FROM messages m
            JOIN users u ON m.author_id = u.id
            LEFT JOIN messages parent ON m.responded_to = parent.id
            LEFT JOIN users pu ON parent.author_id = pu.id
            ORDER BY m.created_at DESC
            LIMIT ? OFFSET ?
        `).all(limit, offset);

        const formattedMessages = messages.map(msg => ({
            ...msg,
            reply_to: msg.responded_to ? {
                id: msg.responded_to,
                content: msg.reply_content,
                author_id: msg.reply_author_id,
                first_name: msg.reply_author_first_name,
                last_name: msg.reply_author_last_name
            } : null
        }));

        res.json({ success: true, data: formattedMessages });
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ success: false, message: 'Erreur lors de la récupération des messages.' });
    }
};

export const createMessage = (messageData) => {
    const { author_id, content, reply_to_id } = messageData;
    try {
        const info = db.prepare('INSERT INTO messages (author_id, content, responded_to, created_at) VALUES (?, ?, ?, ?)')
            .run(author_id, content, reply_to_id || null, new Date().toISOString());

        // Récupérer le message inséré avec les infos utilisateur pour le broadcast
        const rawMessage = db.prepare(`
            SELECT 
                m.*, 
                u.pseudo, u.user_color, u.first_name, u.last_name,
                parent.content as reply_content,
                parent.author_id as reply_author_id,
                pu.first_name as reply_author_first_name,
                pu.last_name as reply_author_last_name
            FROM messages m
            JOIN users u ON m.author_id = u.id
            LEFT JOIN messages parent ON m.responded_to = parent.id
            LEFT JOIN users pu ON parent.author_id = pu.id
            WHERE m.id = ?
        `).get(info.lastInsertRowid);

        const newMessage = {
            ...rawMessage,
            reply_to: rawMessage.responded_to ? {
                id: rawMessage.responded_to,
                content: rawMessage.reply_content,
                author_id: rawMessage.reply_author_id,
                first_name: rawMessage.reply_author_first_name,
                last_name: rawMessage.reply_author_last_name
            } : null
        };

        return newMessage;
    } catch (error) {
        console.error('Error saving message:', error);
        throw error;
    }
};

export const deleteMessage = (messageId, userId) => {
    try {
        const message = db.prepare('SELECT author_id FROM messages WHERE id = ?').get(messageId);

        if (!message) {
            return { success: false, message: 'Message non trouvé.' };
        }

        if (message.author_id !== userId) {
            return { success: false, message: 'Vous ne pouvez supprimer que vos propres messages.' };
        }

        db.prepare('DELETE FROM messages WHERE id = ?').run(messageId);
        return { success: true };
    } catch (error) {
        console.error('Error deleting message:', error);
        throw error;
    }
};
