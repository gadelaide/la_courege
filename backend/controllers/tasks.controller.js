import db from '../db/db.js';

export const getAll = (req, res) => {
    const { user_id } = req.query;
    try {
        let query;
        let tasks;
        if (user_id) {
            query = `
                SELECT t.*, 
                       (CASE WHEN urt.task_id IS NOT NULL THEN 1 ELSE 0 END) AS is_read
                FROM tasks t
                LEFT JOIN user_read_tasks urt ON t.id = urt.task_id AND urt.user_id = ?
                ORDER BY t.status ASC, t.due_date ASC
            `;
            tasks = db.prepare(query).all(user_id);
        } else {
            query = `
                SELECT *, 0 AS is_read 
                FROM tasks 
                ORDER BY status ASC, due_date ASC
            `;
            tasks = db.prepare(query).all();
        }

        res.json({
            success: true,
            data: tasks
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des tâches:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const create = (req, res) => {
    const createdBy = req.body.created_by || req.body.user_id;
    const { title, description, due_date } = req.body;

    if (!title || !createdBy) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const result = db.prepare(`
      INSERT INTO tasks (title, description, due_date, created_by, status)
      VALUES (?, ?, ?, ?, 'pending')
    `).run(title, description, due_date, createdBy);

        const newTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);

        res.json({ success: true, id: result.lastInsertRowid, data: newTask });
    } catch (error) {
        console.error('Erreur lors de l\'ajout de la tâche:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const update = (req, res) => {
    const { id, title, description, due_date, user_id } = req.body;

    if (!id || !title || !user_id) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const result = db.prepare(`
      UPDATE tasks 
      SET title = ?, description = ?, due_date = ? 
      WHERE id = ?
    `).run(title, description, due_date, id);

        if (result.changes === 0) {
            return res.status(404).json({ success: false, message: 'Tâche non trouvée.' });
        }

        const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
        res.json({ success: true, data: updatedTask });

    } catch (error) {
        console.error('Erreur lors de la mise à jour de la tâche:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const updateStatus = (req, res) => {
    const { id, status, user_id } = req.body;

    if (!id || !status || !user_id) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const result = db.prepare(`
      UPDATE tasks 
      SET status = ? 
      WHERE id = ?
    `).run(status, id);

        if (result.changes === 0) {
            return res.status(404).json({ success: false, message: 'Tâche non trouvée.' });
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Erreur lors du changement de statut:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};

export const remove = (req, res) => {
    const { id, user_id } = req.body;

    if (!id || !user_id) {
        return res.status(400).json({ success: false, message: 'Données manquantes.' });
    }

    try {
        const result = db.prepare(`
      DELETE FROM tasks 
      WHERE id = ?
    `).run(id);

        if (result.changes === 0) {
            return res.status(404).json({ success: false, message: 'Tâche non trouvée.' });
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Erreur lors de la suppression de la tâche:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};
