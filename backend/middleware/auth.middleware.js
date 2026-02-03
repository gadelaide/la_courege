import db from '../db/db.js';

/**
 * Middleware pour vérifier si l'utilisateur est authentifié.
 * En l'absence de token, on vérifie simplement si l'ID utilisateur est fourni et valide.
 */
export const isAuthenticated = (req, res, next) => {
    // Récupérer l'ID utilisateur depuis le body (POST) ou les query params (GET)
    // Attention: req.body peut être undefined si le parser n'a pas encore tourné (ex: upload)
    const userId = (req.body && req.body.user_id) || req.query.user_id;

    if (!userId) {
        return res.status(401).json({
            success: false,
            message: 'Non autorisé. ID utilisateur manquant.'
        });
    }

    try {
        const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Non autorisé. Utilisateur invalide.'
            });
        }

        // Attacher l'utilisateur à la requête pour usage ultérieur
        req.user = user;
        next();
    } catch (error) {
        console.error('Erreur middleware auth:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur lors de l\'authentification.'
        });
    }
};
