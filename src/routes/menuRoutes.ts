import { Router } from 'express';
import { getCategories, getMenuItems } from '../controllers/menuController';
import { createMenuItem, updateMenuItem, deleteMenuItem } from '../controllers/adminMenuController';
import { authenticateJWT, isAdmin } from '../middleware/authMiddleware';
import upload from '../middleware/uploadMiddleware';

const router = Router();

router.get('/categories', getCategories);
router.get('/items', getMenuItems);

// Admin routes
router.post('/items', authenticateJWT, isAdmin, upload.single('image'), createMenuItem);
router.put('/items/:id', authenticateJWT, isAdmin, upload.single('image'), updateMenuItem);
router.delete('/items/:id', authenticateJWT, isAdmin, deleteMenuItem);

export default router;
