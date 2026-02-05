import express from 'express';
import * as documentsController from '../controllers/documents.controller.js';
import { isAuthenticated } from '../middleware/auth.middleware.js';

const router = express.Router();

// --- CATEGORIES ---
router.get('/categories', documentsController.getAllCategories);
router.post('/categories/add', isAuthenticated, documentsController.createCategory);
router.post('/categories/update', isAuthenticated, documentsController.updateCategory);
router.post('/categories/delete', isAuthenticated, documentsController.removeCategory);

// --- STORAGE ---
router.get('/storage', isAuthenticated, documentsController.getStorageInfo);

// --- DOCUMENTS ---
router.get('/documents', documentsController.getAllDocuments);
router.post('/documents/upload', isAuthenticated, documentsController.uploadMiddleware.single('file'), documentsController.uploadDocument);
router.get('/documents/download', isAuthenticated, documentsController.downloadDocument);
router.post('/documents/update', isAuthenticated, documentsController.updateDocument);
router.post('/documents/delete', isAuthenticated, documentsController.removeDocument);

export default router;
