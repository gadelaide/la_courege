import db from '../db/db.js';
import bcrypt from 'bcrypt';


export const getSettings = (req, res) => {
    const { user_id } = req.query;

    if (!user_id) {
        return res.status(400).json({ success: false, message: 'ID utilisateur manquant.' });
    }

    try {
        const user = db.prepare(`
            SELECT 
                p.*, 
                u.theme_preference, u.user_color, u.first_name, u.last_name, u.pseudo, u.birth_date, u.is_birthday_public, 
                u.notify_messages, u.notify_announcements, u.notify_tasks, u.notify_events 
            FROM users u 
            LEFT JOIN presences p ON u.id = p.user_id 
            WHERE u.id = ?
        `).get(user_id);

        if (user) {
            res.json({
                success: true,
                data: user
            });
        } else {
            res.status(404).json({ success: false, message: 'Utilisateur non trouvé.' });
        }
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ success: false, message: 'Erreur lors de la récupération des paramètres.' });
    }
};

export const updateProfile = (req, res) => {
    const { user_id, theme_preference, user_color, birth_date, is_birthday_public, push_token, notify_messages, notify_announcements, notify_tasks, notify_events } = req.body;

    try {
        const updates = [];
        const params = [];

        if (theme_preference !== undefined) {
            updates.push("theme_preference = ?");
            params.push(theme_preference);
        }
        if (user_color !== undefined) {
            updates.push("user_color = ?");
            params.push(user_color);
        }
        if (birth_date !== undefined) {
            updates.push("birth_date = ?");
            params.push(birth_date);
        }
        if (is_birthday_public !== undefined) {
            updates.push("is_birthday_public = ?");
            params.push(is_birthday_public);
        }
        // New fields
        if (push_token !== undefined) {
            updates.push("push_token = ?");
            params.push(push_token);
        }
        if (notify_messages !== undefined) {
            updates.push("notify_messages = ?");
            params.push(notify_messages);
        }
        if (notify_announcements !== undefined) {
            updates.push("notify_announcements = ?");
            params.push(notify_announcements);
        }
        if (notify_tasks !== undefined) {
            updates.push("notify_tasks = ?");
            params.push(notify_tasks);
        }
        if (notify_events !== undefined) {
            updates.push("notify_events = ?");
            params.push(notify_events);
        }

        if (updates.length > 0) {
            params.push(user_id);
            db.prepare(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`).run(...params);
        }

        res.json({ success: true, message: 'Settings updated successfully' });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour des préférences.' });
    }
};

export const updateAccount = async (req, res) => {
    const { user_id, current_password, new_pseudo, new_password } = req.body;

    if (!user_id || !current_password || !new_pseudo) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    // 🔹 Normalisation pseudo
    const normalizedPseudo = new_pseudo.trim().toLowerCase();

    try {
        const user = db.prepare('SELECT password, pseudo FROM users WHERE id = ?').get(user_id);

        if (!user) {
            return res.status(404).json({ success: false, message: 'Utilisateur non trouvé.' });
        }

        const isMatch = await bcrypt.compare(current_password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Mot de passe actuel incorrect.' });
        }

        // 🔍 Vérifier unicité du pseudo normalisé
        const existingUser = db.prepare(
            'SELECT id FROM users WHERE pseudo = ? AND id != ?'
        ).get(normalizedPseudo, user_id);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Cet identifiant est déjà utilisé.',
            });
        }

        let updateQuery = 'UPDATE users SET pseudo = ?';
        const params = [normalizedPseudo];

        if (new_password) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(new_password, salt);
            updateQuery += ', password = ?';
            params.push(hashedPassword);
        }

        updateQuery += ' WHERE id = ?';
        params.push(user_id);

        db.prepare(updateQuery).run(...params);

        res.json({ success: true });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({
                success: false,
                message: 'Cet identifiant est déjà utilisé.',
            });
        }

        console.error('Erreur updateAccount:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const getUnreadCount = (req, res) => {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ success: false, message: 'ID utilisateur manquant.' });
    }

    try {
        // Count unread announcements
        const unreadAnnouncementsQuery = `
            SELECT COUNT(*) as count 
            FROM announcements a
            WHERE NOT EXISTS (
                SELECT 1 FROM user_read_announcements ura 
                WHERE ura.announcement_id = a.id AND ura.user_id = ?
            )
        `;
        const unreadAnnouncements = db.prepare(unreadAnnouncementsQuery).get(id).count;

        // Count unread tasks
        const unreadTasksQuery = `
            SELECT COUNT(*) as count 
            FROM tasks t
            WHERE NOT EXISTS (
                SELECT 1 FROM user_read_tasks urt 
                WHERE urt.task_id = t.id AND urt.user_id = ?
            )
        `;
        const unreadTasks = db.prepare(unreadTasksQuery).get(id).count;

        // Count unread messages (messages generated after the last read message)
        const lastReadMsgQuery = `SELECT last_read_message_id FROM user_read_messages WHERE user_id = ?`;
        const lastReadMsg = db.prepare(lastReadMsgQuery).get(id);

        let unreadMessages = 0;
        if (lastReadMsg && lastReadMsg.last_read_message_id) {
            const unreadMsgsQuery = `
                SELECT COUNT(*) as count 
                FROM messages 
                WHERE id > ? AND author_id != ?
            `;
            unreadMessages = db.prepare(unreadMsgsQuery).get(lastReadMsg.last_read_message_id, id).count;
        } else {
            // If no record exists, consider messages sent by others as unread
            const countAllMsgsQuery = `SELECT COUNT(*) as count FROM messages WHERE author_id != ?`;
            unreadMessages = db.prepare(countAllMsgsQuery).get(id).count;
        }

        res.json({
            success: true,
            data: {
                announcements: unreadAnnouncements,
                tasks: unreadTasks,
                messages: unreadMessages
            }
        });
    } catch (error) {
        console.error('Error fetching unread counts:', error);
        res.status(500).json({ success: false, message: 'Erreur lors de la récupération des compteurs non lus.' });
    }
};

export const markAsRead = (req, res) => {
    const { id } = req.params;
    const { type, item_id } = req.body; // type: 'announcement', 'task', 'message'

    if (!id || !type || !item_id) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        if (type === 'announcement') {
            db.prepare(`
                INSERT OR IGNORE INTO user_read_announcements (user_id, announcement_id) 
                VALUES (?, ?)
            `).run(id, item_id);
        } else if (type === 'task') {
            db.prepare(`
                INSERT OR IGNORE INTO user_read_tasks (user_id, task_id) 
                VALUES (?, ?)
            `).run(id, item_id);
        } else if (type === 'message') {
            db.prepare(`
                INSERT INTO user_read_messages (user_id, last_read_message_id) 
                VALUES (?, ?)
                ON CONFLICT(user_id) DO UPDATE SET last_read_message_id = excluded.last_read_message_id
            `).run(id, item_id);
        } else {
            return res.status(400).json({ success: false, message: 'Type inconnu.' });
        }

        res.json({ success: true, message: 'Marqué comme lu.' });
    } catch (error) {
        console.error('Error marking as read:', error);
        res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour du statut de lecture.' });
    }
};
