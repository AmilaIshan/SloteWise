import { Router } from "express";
import { asyncHandler } from "../../utils/async-handler.js";
import { protect, requireTenantMembership, requireTenantRole } from "../../middleware/auth.middleware.js";
import * as serviceController from './serivce.controller.js'
import { validateSchema } from "../../middleware/validate.middleware.js";
import { serviceSchema, updateServiceSchema } from "./service.schema.js";

const router = Router();

// create a service
router.post('/:tenantId/services',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
    validateSchema(serviceSchema),
    asyncHandler(serviceController.createServiceController)
)


// get service
router.get('/:tenantId/services',
    asyncHandler(protect),
    asyncHandler(serviceController.getServiceController),
)


// Get a specific service
router.get('/:tenantId/services/:serviceId',
    asyncHandler(protect),
    asyncHandler(serviceController.getSpecificServiceController)
)


// Update a service
router.post('/:tenantId/services/:serviceId',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
    validateSchema(updateServiceSchema),
    asyncHandler(serviceController.updateServiceController)
)


// Deactivate a service
router.post('/:tenantId/services/:serviceId/delete',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
    asyncHandler(serviceController.deactivateServiceController)
)

export default router;