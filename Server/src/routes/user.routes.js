import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.get('/me', userController.getMe);
router.patch('/me', validate(userController.updateProfileSchema), userController.updateMe);
router.post('/me/avatar', uploadImages.single('avatar'), userController.uploadAvatar);
router.patch('/me/password', validate(userController.changePasswordSchema), userController.changePassword);
router.patch('/me/notifications', userController.updateNotificationPrefs);
router.get('/me/activity', userController.getAccountActivity);
router.delete('/me', userController.requestAccountDeletion);

router.get('/me/dashboard', authorize('customer', 'admin'), userController.getCustomerDashboard);
router.get('/me/saved-dealers', userController.getSavedDealers);
router.post('/me/saved-dealers/:dealerId', userController.saveDealer);
router.delete('/me/saved-dealers/:dealerId', userController.removeSavedDealer);

export default router;
