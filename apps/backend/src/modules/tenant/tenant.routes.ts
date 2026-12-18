import { Router } from "express";
import { validateSchema } from "../../middleware/validate.middleware.js";
import { tenantSchema } from "./tenant.schema.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { tenantController } from "./tenant.controller.js";
import { protect, requireTenantMembership, requireTenantRole } from "../../middleware/auth.middleware.js";


const router = Router();

router.post('/create',
    asyncHandler(protect),
    validateSchema(tenantSchema),
    asyncHandler(tenantController)
)

router.get('/:tenantId/service',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
)

export default router;