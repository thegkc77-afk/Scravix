import { Router } from 'express';
import * as dealerController from '../controllers/dealer.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { uploadDocuments } from '../middleware/upload.js';

const router = Router();

// Public discovery & profile
router.get('/', dealerController.discoverDealers);

// Authenticated dealer self-management (must come before /:id)
router.get('/me/profile', authenticate, authorize('dealer'), dealerController.getMyDealerProfile);
router.patch('/me/profile', authenticate, authorize('dealer'), dealerController.updateMyDealerProfile);
router.post(
  '/me/documents',
  authenticate,
  authorize('dealer'),
  uploadDocuments.single('document'),
  dealerController.uploadVerificationDoc
);
router.get('/me/dashboard', authenticate, authorize('dealer'), dealerController.getDealerDashboard);

// Public dealer profile by ID
router.get('/:id', dealerController.getPublicDealerProfile);

export default router;
