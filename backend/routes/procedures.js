import express from 'express';
import * as proceduresController from '../controllers/procedures.controller.js';

const router = express.Router();

router.get('/', proceduresController.getAll);
router.get('/', proceduresController.getAll);
router.post('/add', proceduresController.create);
router.post('/update', proceduresController.update);
router.post('/delete', proceduresController.remove);

// Compatibilité temporaire pour .php
router.get('/get_all.php', proceduresController.getAll);
router.post('/add.php', proceduresController.create);
router.post('/update.php', proceduresController.update);
router.post('/delete.php', proceduresController.remove);

router.get('/get_one.php', (req, res) => {
    req.params.id = req.query.id;
    proceduresController.getOne(req, res);
});

router.get('/:id', proceduresController.getOne);

export default router;
