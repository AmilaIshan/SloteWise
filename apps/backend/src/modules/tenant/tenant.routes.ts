import { Router } from "express";
import { validateSchema } from "../../middleware/validate.middleware.js";
import { tenantSchema } from "./tenant.schema.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { tenantController } from "./tenant.controller.js";
import { protect, requireTenantMembership, requireTenantRole } from "../../middleware/auth.middleware.js";
import * as tenantControllers from './tenant.controller.js'
import * as manageTenantSchema from "./tenant.schema.js"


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

// Tenant Routes

router.get('/',
    asyncHandler(tenantControllers.getTenants)
)

router.get('/workspace',
    asyncHandler(protect),
    asyncHandler(tenantControllers.getUsersWorkspace)
)


router.get('/workspace/:tenantId',
    asyncHandler(protect),
    asyncHandler(tenantControllers.getWorkspace)
)


router.post('/workspace/:tenantId/update',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
    asyncHandler(tenantControllers.updateWorkspace)
)

router.post('/workspace/:tenantId/delete',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
    asyncHandler(tenantControllers.deleteWorkspace)
)


// Manage Members
router.get(
    "/:tenantId/members",
    asyncHandler(protect),
    asyncHandler(tenantControllers.getWorkspaceMember)
);

router.post(
    "/members",
    asyncHandler(protect),
    validateSchema(manageTenantSchema.addMember),
    asyncHandler(tenantControllers.addMember)
);

router.post(
    "/members/:tenantId",
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
    validateSchema(manageTenantSchema.updateMember),
    asyncHandler(tenantControllers.updateMember)
);

router.delete(
    "/members/:tenantId",
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "ADMIN"]),
    validateSchema(manageTenantSchema.removeMember),
    asyncHandler(tenantControllers.removeMember)
);



export default router;