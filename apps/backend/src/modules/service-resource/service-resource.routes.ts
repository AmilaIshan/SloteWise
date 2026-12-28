import { Router } from "express";
import * as serviceResourceController from './service-resource.controller.js';
import { asyncHandler } from "../../utils/async-handler.js";
import { protect, requireTenantMembership, requireTenantRole } from "../../middleware/auth.middleware.js";
import { validateSchema } from "../../middleware/validate.middleware.js";
import { serviceResourceSchema } from "./service-resource.schema.js";

const router = Router()

// create service-resource
router.post('/:tenantId/service-resource',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    validateSchema(serviceResourceSchema),
    requireTenantRole(["ADMIN", "OWNER"]),
    asyncHandler(serviceResourceController.createServiceResourceController)
)

// get service-resource
router.get('/:tenantId/service-resource',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    asyncHandler(serviceResourceController.getServiceResourceController)
)

// get specific service-resource
router.get('/:tenantId/service-resource/:serviceId/:resourceId',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    asyncHandler(serviceResourceController.getSpecificServiceResourceController)
)

//remove service-resource
router.delete('/:tenantId/service-resource/:serviceId/:resourceId',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["ADMIN", "OWNER"]),
    asyncHandler(serviceResourceController.removeServiceResourceController)
)


export default router;