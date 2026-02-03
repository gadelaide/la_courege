import express from 'express';
import * as eventsController from '../controllers/events.controller.js';

const router = express.Router();

router.post('/add', eventsController.create);
router.post('/update', eventsController.update);
router.post('/delete', eventsController.remove);

// Compatibilité temporaire pour .php
router.get('/get_one.php', (req, res) => {
    req.params.id = req.query.id;
    eventsController.getOne(req, res);
});
router.post('/add.php', eventsController.create);
router.post('/update.php', eventsController.update);
router.post('/delete.php', eventsController.remove);

router.get('/:id', eventsController.getOne);

export default router;
