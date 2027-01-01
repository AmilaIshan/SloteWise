import { Router } from "express";
import { asyncHandler } from "../../utils/async-handler.js";
import { protect, requireTenantMembership } from "../../middleware/auth.middleware.js";
import { availabilityController } from "./availability.controller.js";
import { validateSchema } from "../../middleware/validate.middleware.js";
import { availabilitySchema } from "./availability.schema.js";

const router = Router();

router.get('/:tenantId/resource/:resourceId/service/:serviceId',
    asyncHandler(protect),
    validateSchema(availabilitySchema),
    asyncHandler(requireTenantMembership),
    asyncHandler(availabilityController)
)

export default router;