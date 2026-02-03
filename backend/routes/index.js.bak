import express from 'express';
import * as authController from '../controllers/auth.controller.js';
import announcementsRoutes from './announcements.js';
import tasksRoutes from './tasks.js';
import presencesRoutes from './presences.js';
import calendarRoutes from './calendar.js';
import eventsRoutes from './events.js';
import proceduresRoutes from './procedures.js';
import documentsRoutes from './documents.js';
import usersRoutes from './users.js';
import messagesRoutes from './messages.js';
import feedbackRoutes from './feedback.js';

const router = express.Router();

router.post('/login', authController.login);
router.use('/announcements', announcementsRoutes);
router.use('/tasks', tasksRoutes);
router.use('/presences', presencesRoutes);
router.use('/calendar', calendarRoutes);
router.use('/events', eventsRoutes);
router.use('/procedures', proceduresRoutes);
router.use('/documents', documentsRoutes);
router.use('/users', usersRoutes);
router.use('/messages', messagesRoutes);
router.use('/feedback', feedbackRoutes);

export default router;
