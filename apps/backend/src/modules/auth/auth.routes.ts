import { Router } from 'express';
import { validateSchema } from '../../middleware/validate.middleware.js';
import { registerSchema, loginSchema } from './auth.schema.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { registerController, loginController, getCurrentUser, logoutController } from './auth.controller.js';
import { protect } from '../../middleware/auth.middleware.js';
const router = Router();

router.post('/register',
    validateSchema(registerSchema),
    asyncHandler(registerController)
);

router.post('/login',
    validateSchema(loginSchema),
    asyncHandler(loginController)
)

router.get('/me',
    asyncHandler(protect),
    asyncHandler(getCurrentUser)
)

router.post('/logout', logoutController)

export default router;