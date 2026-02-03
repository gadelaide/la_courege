import express from 'express';
import * as messagesController from '../controllers/messages.controller.js';

const router = express.Router();

router.get('/', messagesController.getMessages);

export default router;
