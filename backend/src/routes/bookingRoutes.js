import { Router } from 'express';
import {
  cancelBooking,
  createBooking,
  getBookingById,
  getMyBookingSummary,
  getMyBookings,
} from '../controllers/bookingController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post('/', authorize('attendee'), createBooking);
router.get('/summary', getMyBookingSummary);
router.get('/my', getMyBookings);
router.get('/:id', getBookingById);
router.post('/:id/cancel', cancelBooking);

export default router;
