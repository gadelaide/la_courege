import express from 'express';
import * as usersController from '../controllers/users.controller.js';

const router = express.Router();

router.get('/settings', usersController.getSettings);
router.post('/settings/update', usersController.updateProfile);
router.post('/account/update', usersController.updateAccount);

// Compatibilité temporaire pour .php
router.get('/get_settings.php', usersController.getSettings);
router.post('/update_settings.php', usersController.updateProfile);
router.post('/update_account.php', usersController.updateAccount);

router.get('/:id/unread', usersController.getUnreadCount);
router.post('/:id/read', usersController.markAsRead);

export default router;
