import db from '../db/db.js';

export const getOne = (req, res) => {
    const { id } = req.params;
    try {
        const event = db.prepare(`
      SELECT e.*, u.first_name, u.last_name, u.pseudo
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      WHERE e.id = ?
    `).get(id);

        if (!event) return res.status(404).json({ success: false, message: 'Événement non trouvé.' });
        res.json({ success: true, data: event });
    } catch (error) {
        console.error('Erreur getOne event:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const create = (req, res) => {
    const { event_name, start_date, end_date, location, description, created_by } = req.body;

    if (!event_name || !start_date || !end_date || !created_by) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const result = db.prepare(`
      INSERT INTO events (event_name, start_date, end_date, location, description, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(event_name, start_date, end_date, location || '', description || '', created_by);

        const newEvent = db.prepare('SELECT * FROM events WHERE id = ?').get(result.lastInsertRowid);
        res.json({ success: true, data: newEvent });
    } catch (error) {
        console.error('Erreur create event:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const update = (req, res) => {
    const { id, event_name, start_date, end_date, location, description, user_id } = req.body;

    if (!id || !event_name || !start_date || !end_date || !user_id) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const event = db.prepare('SELECT created_by FROM events WHERE id = ?').get(id);
        if (!event) return res.status(404).json({ success: false, message: 'Événement non trouvé.' });
        if (event.created_by != user_id) return res.status(403).json({ success: false, message: 'Non autorisé.' });

        db.prepare(`
      UPDATE events 
      SET event_name = ?, start_date = ?, end_date = ?, location = ?, description = ?
      WHERE id = ?
    `).run(event_name, start_date, end_date, location || '', description || '', id);

        const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
        res.json({ success: true, data: updated });
    } catch (error) {
        console.error('Erreur update event:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const remove = (req, res) => {
    const { id, user_id } = req.body;

    if (!id || !user_id) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const event = db.prepare('SELECT created_by FROM events WHERE id = ?').get(id);
        if (!event) return res.status(404).json({ success: false, message: 'Événement non trouvé.' });
        if (event.created_by != user_id) return res.status(403).json({ success: false, message: 'Non autorisé.' });

        db.prepare('DELETE FROM events WHERE id = ?').run(id);
        res.json({ success: true });
    } catch (error) {
        console.error('Erreur delete event:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};
