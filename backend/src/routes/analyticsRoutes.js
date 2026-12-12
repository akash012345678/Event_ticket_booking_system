import { Router } from 'express';
import {
  getAdminOverview,
  getOrganizerBookings,
  getOrganizerEventsAnalytics,
  getOrganizerOverview,
  getOrganizerRevenue,
} from '../controllers/analyticsController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

// Organizer analytics (strictly scoped to req.user._id for organizers)
router.get(
  '/organizer/overview',
  authorize('organizer', 'admin'),
  getOrganizerOverview
);
router.get(
  '/organizer/revenue',
  authorize('organizer', 'admin'),
  getOrganizerRevenue
);
router.get(
  '/organizer/bookings',
  authorize('organizer', 'admin'),
  getOrganizerBookings
);
router.get(
  '/organizer/events',
  authorize('organizer', 'admin'),
  getOrganizerEventsAnalytics
);

// Platform-wide admin analytics
router.get('/admin/overview', authorize('admin'), getAdminOverview);

export default router;
