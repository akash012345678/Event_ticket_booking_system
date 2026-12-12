import { Router } from 'express';
import {
  getAdminBookings,
  getAdminEvents,
  getAdminUserById,
  getAdminUsers,
  updateAdminUserStatus,
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/users', getAdminUsers);
router.get('/users/:id', getAdminUserById);
router.patch('/users/:id/status', updateAdminUserStatus);

router.get('/events', getAdminEvents);

router.get('/bookings', getAdminBookings);

export default router;
