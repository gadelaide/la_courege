import express from 'express';
import * as announcementsController from '../controllers/announcements.controller.js';

const router = express.Router();

router.get('/', announcementsController.getAnnouncements);
router.get('/:id', announcementsController.getOne);
router.post('/add', announcementsController.createAnnouncement);
router.post('/update', announcementsController.update);
router.post('/delete', announcementsController.remove);

// Compatibilité temporaire
router.get('/get_all.php', announcementsController.getAnnouncements);
router.get('/get_one.php', (req, res) => {
    req.params.id = req.query.id;
    announcementsController.getOne(req, res);
});
router.post('/add.php', (req, res) => {
    // Adaptation si le front envoie encore du form-urlencoded via .php
    announcementsController.createAnnouncement(req, res);
});
router.post('/update.php', announcementsController.update);
router.post('/delete.php', announcementsController.remove);

export default router;
