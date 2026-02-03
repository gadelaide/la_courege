import express from 'express';
import * as presencesController from '../controllers/presences.controller.js';

const router = express.Router();

router.get('/', presencesController.getByUserId);
router.post('/add', presencesController.create);
router.post('/update', presencesController.update);
router.post('/delete', presencesController.remove);

// Compatibilité temporaire pour .php
router.get('/get_my.php', presencesController.getByUserId);
router.get('/get_one.php', (req, res) => {
    req.params.id = req.query.id;
    presencesController.getOne(req, res);
});
router.post('/add.php', presencesController.create);
router.post('/update.php', presencesController.update);
router.post('/delete.php', presencesController.remove);

router.get('/:id', presencesController.getOne);

export default router;
