import express from 'express';
import * as documentsController from '../controllers/documents.controller.js';
import { isAuthenticated } from '../middleware/auth.middleware.js';

const router = express.Router();

// --- CATEGORIES ---
router.get('/categories', documentsController.getAllCategories);
router.post('/categories/add', isAuthenticated, documentsController.createCategory);
router.post('/categories/update', isAuthenticated, documentsController.updateCategory);
router.post('/categories/delete', isAuthenticated, documentsController.removeCategory);

// Compatibilité temporaire pour .php
router.get('/categories/get_all.php', documentsController.getAllCategories);
router.post('/categories/add.php', isAuthenticated, documentsController.createCategory);
router.post('/categories/update.php', isAuthenticated, documentsController.updateCategory);
router.post('/categories/delete.php', isAuthenticated, documentsController.removeCategory);

// --- DOCUMENTS ---
router.get('/documents', documentsController.getAllDocuments);
router.post('/documents/upload', isAuthenticated, documentsController.uploadMiddleware.single('file'), documentsController.uploadDocument);
router.get('/documents/download', isAuthenticated, documentsController.downloadDocument);
router.post('/documents/update', isAuthenticated, documentsController.updateDocument);
router.post('/documents/delete', isAuthenticated, documentsController.removeDocument);

// Compatibilité temporaire pour .php
router.get('/documents/get_all.php', documentsController.getAllDocuments);
router.post('/documents/upload.php', isAuthenticated, documentsController.uploadMiddleware.single('file'), documentsController.uploadDocument);
router.get('/documents/download.php', isAuthenticated, documentsController.downloadDocument);
router.post('/documents/update.php', isAuthenticated, documentsController.updateDocument);
router.post('/documents/delete.php', isAuthenticated, documentsController.removeDocument);

export default router;
