import { Router } from "express";
import * as resourceController from './resource.controller.js'
import { asyncHandler } from "../../utils/async-handler.js";
import { validateSchema } from "../../middleware/validate.middleware.js";
import { resourceSchema, updateResourceSchema } from "./resource.schema.js";
import { protect, requireTenantMembership, requireTenantRole } from "../../middleware/auth.middleware.js";

const router = Router();

router.get('/:tenantId',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    asyncHandler(resourceController.getResourceController)
)

// get specific resource
router.get('/:tenantId/:resourceId',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    asyncHandler(resourceController.getSpecificResourceController)
)

// create a resource
router.post("/:tenantId/resource",
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
    validateSchema(resourceSchema),
    asyncHandler(resourceController.createResourceController)
)

// update a resource
router.post('/:tenantId/resource/:resourceId/update',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
    validateSchema(updateResourceSchema),
    asyncHandler(resourceController.updateResourceController)
)

// resource activation
router.patch('/:tenantId/resource/:resourceId/activate',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
    asyncHandler(resourceController.activateResourceController)
)

// resource deactivate
router.patch('/:tenantId/resource/:resourceId/deactivate',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
    asyncHandler(resourceController.deactivateResourceController)
)


export default router;

