import express from 'express';
import * as tasksController from '../controllers/tasks.controller.js';

const router = express.Router();

router.get('/', tasksController.getAll);
router.post('/add', tasksController.create);
router.post('/update', tasksController.update);
router.post('/update_status', tasksController.updateStatus);
router.post('/delete', tasksController.remove);

// Compatibilité temporaire
router.get('/get_all.php', tasksController.getAll);
router.post('/add.php', tasksController.create);
router.post('/update.php', tasksController.update);
router.post('/update_status.php', tasksController.updateStatus);
router.post('/delete.php', tasksController.remove);

export default router;
