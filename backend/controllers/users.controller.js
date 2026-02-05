import db from '../db/db.js';
import bcrypt from 'bcrypt';

export const getSettings = (req, res) => {
    const userId = req.query.user_id;

    if (!userId) {
        return res.status(400).json({ success: false, message: 'ID utilisateur manquant.' });
    }

    try {
        const user = db.prepare('SELECT theme_preference, user_color, pseudo, birth_date, is_birthday_public FROM users WHERE id = ?').get(userId);

        if (!user) {
            return res.status(404).json({ success: false, message: 'Utilisateur non trouvé.' });
        }

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('Erreur getSettings:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const updateSettings = (req, res) => {
    const { user_id, theme_preference, user_color, birth_date, is_birthday_public } = req.body;

    if (!user_id) {
        return res.status(400).json({ success: false, message: 'ID utilisateur manquant.' });
    }

    try {
        db.prepare('UPDATE users SET theme_preference = ?, user_color = ?, birth_date = ?, is_birthday_public = ? WHERE id = ?')
            .run(theme_preference, user_color, birth_date, is_birthday_public, user_id);

        res.json({ success: true, message: 'Paramètres mis à jour.' });
    } catch (error) {
        console.error('Erreur updateSettings:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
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
