import { Router } from 'express';
import { createOrder, getOrders, getDashboardStats } from '../controllers/orderController';
import { authenticateJWT, isAdmin } from '../middleware/authMiddleware';

const router = Router();

router.post('/', createOrder);
router.get('/', getOrders);
router.get('/stats', authenticateJWT, isAdmin, getDashboardStats);

export default router;
