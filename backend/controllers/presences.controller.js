import db from '../db/db.js';

export const getByUserId = (req, res) => {
  const { user_id } = req.query;
  if (!user_id) return res.status(400).json({ success: false, message: 'ID utilisateur manquant.' });

  try {
    const presences = db.prepare('SELECT * FROM presences WHERE user_id = ? ORDER BY start_date DESC').all(user_id);
    res.json({ success: true, data: presences });
  } catch (error) {
    console.error('Erreur getByUserId:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

export const getOne = (req, res) => {
  const { id } = req.params;
  try {
    const presence = db.prepare('SELECT * FROM presences WHERE id = ?').get(id);
    if (!presence) return res.status(404).json({ success: false, message: 'Présence non trouvée.' });
    res.json({ success: true, data: presence });
  } catch (error) {
    console.error('Erreur getOne:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

export const create = (req, res) => {
  const { user_id, start_date, end_date, comment } = req.body;
  if (!user_id || !start_date || !end_date) {
    return res.status(400).json({ success: false, message: 'Données manquantes.' });
  }

  try {
    const result = db.prepare(`
      INSERT INTO presences (user_id, start_date, end_date, comment)
      VALUES (?, ?, ?, ?)
    `).run(user_id, start_date, end_date, comment || '');

    const newPresence = db.prepare('SELECT * FROM presences WHERE id = ?').get(result.lastInsertRowid);
    res.json({ success: true, data: newPresence });
  } catch (error) {
    console.error('Erreur create presence:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

export const update = (req, res) => {
  const { id, user_id, start_date, end_date, comment } = req.body;
  if (!id || !user_id || !start_date || !end_date) {
    return res.status(400).json({ success: false, message: 'Données manquantes.' });
  }

  try {
    const presence = db.prepare('SELECT user_id FROM presences WHERE id = ?').get(id);
    if (!presence) return res.status(404).json({ success: false, message: 'Présence non trouvée.' });
    if (presence.user_id != user_id) return res.status(403).json({ success: false, message: 'Non autorisé.' });

    db.prepare(`
      UPDATE presences 
      SET start_date = ?, end_date = ?, comment = ? 
      WHERE id = ?
    `).run(start_date, end_date, comment || '', id);

    const updated = db.prepare('SELECT * FROM presences WHERE id = ?').get(id);
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Erreur update presence:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

export const remove = (req, res) => {
  const { id, user_id } = req.body;
  if (!id || !user_id) return res.status(400).json({ success: false, message: 'Données manquantes.' });

  try {
    const presence = db.prepare('SELECT user_id FROM presences WHERE id = ?').get(id);
    if (!presence) return res.status(404).json({ success: false, message: 'Présence non trouvée.' });
    if (presence.user_id != user_id) return res.status(403).json({ success: false, message: 'Non autorisé.' });

    db.prepare('DELETE FROM presences WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    console.error('Erreur delete presence:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};
