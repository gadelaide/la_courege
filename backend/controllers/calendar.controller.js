import db from '../db/db.js';

export const getGlobal = (req, res) => {
    const { start, end } = req.query;

    if (!start || !end) {
        return res.status(400).json({ success: false, message: 'Dates de début et fin manquantes.' });
    }

    try {
        // 1. Récupérer les présences avec le nom de l'utilisateur
        const presences = db.prepare(`
      SELECT p.*, u.first_name, u.last_name, u.user_color, u.pseudo
      FROM presences p
      JOIN users u ON p.user_id = u.id
      WHERE (p.start_date <= ? AND p.end_date >= ?)
    `).all(end, start);

        // 2. Récupérer les événements
        const events = db.prepare(`
      SELECT e.*, u.first_name, u.last_name, u.pseudo
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      WHERE (e.start_date <= ? AND e.end_date >= ?)
    `).all(end, start);

        // Pour la compatibilité avec le frontend qui attend .event_name mais peut-être .title selon les cas
        const formattedEvents = events.map(evt => ({
            ...evt,
            title: evt.event_name // Frontend uses evt.title in CustomCalendarView.js:242
        }));

        // 3. Récupérer les anniversaires publics
        const usersWithBirthdays = db.prepare(`
            SELECT id, first_name, last_name, pseudo, birth_date
            FROM users
            WHERE is_birthday_public = 1 AND birth_date IS NOT NULL AND birth_date != ''
        `).all();

        const birthdays = [];
        const startYear = parseInt(start.substring(0, 4));
        const endYear = parseInt(end.substring(0, 4));

        usersWithBirthdays.forEach(user => {
            try {
                // On s'attend à YYYY-MM-DD
                const parts = user.birth_date.split('-');
                if (parts.length < 3) return;
                const bMonth = parts[1];
                const bDay = parts[2];

                for (let year = startYear; year <= endYear; year++) {
                    const bDateStr = `${year}-${bMonth}-${bDay}`;
                    if (bDateStr >= start && bDateStr <= end) {
                        birthdays.push({
                            id: `birthday-${user.id}-${year}`,
                            title: `🎂 Anniversaire de ${user.first_name} ${user.last_name}`,
                            start_date: bDateStr,
                            end_date: bDateStr,
                            type: 'birthday',
                            created_by: user.id,
                            first_name: user.first_name,
                            last_name: user.last_name,
                            pseudo: user.pseudo,
                            is_birthday: true
                        });
                    }
                }
            } catch (e) {
                console.error('Erreur parsing date naissance:', user.birth_date, e);
            }
        });

        res.json({
            success: true,
            data: {
                presences,
                events: [...formattedEvents, ...birthdays]
            }
        });
    } catch (error) {
        console.error('Erreur getGlobal calendar:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur lors de la récupération du calendrier.' });
    }
};
