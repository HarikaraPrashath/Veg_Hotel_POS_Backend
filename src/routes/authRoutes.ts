import { Router } from 'express';
import { register, login, createServant, getServants } from '../controllers/authController';
import { authenticateJWT, isAdmin } from '../middleware/authMiddleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/servants', authenticateJWT, isAdmin, createServant);
router.get('/servants', authenticateJWT, isAdmin, getServants);

export default router;
