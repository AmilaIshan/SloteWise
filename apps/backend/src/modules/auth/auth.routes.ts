import { Router } from 'express';
import { validateSchema } from '../../middleware/validate.middleware.js';
import { registerSchema, loginSchema } from './auth.schema.js';

const router = Router();

router.post('/register',
    validateSchema(registerSchema),
    (req, res) => {
        res.status(201).json({
            success: true,
            message: "Validation sucessful",
            data: req.body
        })
    }
);

router.post('/login',
    validateSchema(loginSchema),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Login successful",
            data: req.body
        })
    }
)

export default router;