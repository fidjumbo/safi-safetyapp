import { Router } from 'express';
import { listUsers, updateUserStatus } from '../controllers/adminController.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.use(protect, allowRoles('ADMIN'));
router.get('/users', listUsers);
router.patch('/users/:id/status', updateUserStatus);
export default router;
