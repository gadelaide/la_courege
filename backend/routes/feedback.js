import express from 'express';
import * as feedbackController from '../controllers/feedback.controller.js';

const router = express.Router();

router.post('/send', feedbackController.send);
router.get('/', feedbackController.getAll);

export default router;
