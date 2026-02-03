import express from 'express';
import * as calendarController from '../controllers/calendar.controller.js';

const router = express.Router();

router.get('/global', calendarController.getGlobal);

// Compatibilité temporaire pour .php
router.get('/get_global.php', calendarController.getGlobal);

export default router;
