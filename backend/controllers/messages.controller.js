import db from '../db/db.js';
import { sendPushNotifications } from '../services/notification.service.js';

export const getMessages = (req, res) => {
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;
    const user_id = req.query.user_id;

    try {
        let lastReadId = 0;
        if (user_id) {
            const lastRead = db.prepare('SELECT last_read_message_id FROM user_read_messages WHERE user_id = ?').get(user_id);
            if (lastRead && lastRead.last_read_message_id) {
                lastReadId = lastRead.last_read_message_id;
            }
        }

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

        res.json({ success: true, data: formattedMessages, last_read_message_id: lastReadId });
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ success: false, message: 'Erreur lors de la récupération des messages.' });
    }
};

export const createMessage = async (messageData) => {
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

        if (!rawMessage) {
            console.error("Erreur: Message inséré mais introuvable (Probable échec du JOIN user)");
            // On renvoie au moins l'ID généré pour éviter le crash frontend, 
            // ou on lance une erreur.
            throw new Error('Erreur interne lors de la création du message');
        }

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

        // --- NOTIFICATIONS PUSH ---
        try {
            const authorName = `${newMessage.first_name} ${newMessage.last_name}`;

            if (reply_to_id) {
                // Notifier l'auteur du message parent s'il a activé les notifs messages
                const parentAuthor = db.prepare('SELECT push_token FROM users WHERE id = ? AND notify_messages = 1').get(newMessage.reply_to.author_id);
                if (parentAuthor && parentAuthor.push_token && newMessage.reply_to.author_id !== author_id) {
                    sendPushNotifications(
                        [parentAuthor.push_token],
                        `Réponse de ${authorName}`,
                        content.length > 50 ? content.substring(0, 50) + '...' : content,
                        { type: 'message', id: newMessage.id }
                    );
                }
            } else {
                // Notifier tout le monde sauf l'auteur (selon préférences)
                const recipients = db.prepare('SELECT push_token FROM users WHERE id != ? AND notify_messages = 1 AND push_token IS NOT NULL').all(author_id);

                // Pour éviter le spam, on peut limiter les notifs globales ou ne rien faire ici
                // Décision prise: Notifier pour les nouveaux messages globaux si activé
                if (recipients.length > 0) {
                    const tokens = recipients.map(r => r.push_token);
                    sendPushNotifications(
                        tokens,
                        `Nouveau message de ${authorName}`,
                        content.length > 50 ? content.substring(0, 50) + '...' : content,
                        { type: 'message', id: newMessage.id }
                    );
                }
            }
        } catch (notifError) {
            console.error('Error sending push notification:', notifError);
            // Non-blocking: we continue even if notification fails
        }
        // -------------------------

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
