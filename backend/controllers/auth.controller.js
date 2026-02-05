import db from '../db/db.js';
import bcrypt from 'bcrypt';

export const login = async (req, res) => {
    let { pseudo, password } = req.body;

    if (!pseudo || !password) {
        return res.status(400).json({
            success: false,
            message: 'Veuillez fournir un pseudo et un mot de passe.'
        });
    }

    // 🔹 Normalisation pseudo
    pseudo = pseudo.trim().toLowerCase();

    try {
        const user = db.prepare(`
            SELECT id, first_name, last_name, pseudo, password, role, birth_date, is_birthday_public
            FROM users
            WHERE pseudo = ?
        `).get(pseudo);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Utilisateur non trouvé.'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Mot de passe incorrect.'
            });
        }

        // On ne renvoie pas le mot de passe
        const { password: _, ...userData } = user;

        res.json({
            success: true,
            message: 'Connexion réussie.',
            donnees_user: userData
        });
    } catch (error) {
        console.error('Erreur lors de la connexion:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur lors de la connexion.'
        });
    }
};
