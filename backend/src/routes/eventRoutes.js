import { Router } from 'express';
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  updateEvent,
} from '../controllers/eventController.js';
import {
  authenticate,
  authorize,
  optionalAuthenticate,
} from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuthenticate, getEvents);
router.get('/:id', getEventById);
router.post('/', authenticate, authorize('organizer', 'admin'), createEvent);
router.put('/:id', authenticate, authorize('organizer', 'admin'), updateEvent);
router.delete(
  '/:id',
  authenticate,
  authorize('organizer', 'admin'),
  deleteEvent
);

export default router;
