import { Router } from "express";
import { asyncHandler } from "../../utils/async-handler.js";
import { protect, requireTenantRole, requireTenantMembership } from "../../middleware/auth.middleware.js";
import * as timeController from "./schedule.controller.js"
import { validateSchema } from "../../middleware/validate.middleware.js";
import * as timeSchema from "./schedule.schema.js";

const router = Router();

// create working hours
router.post('/:tenantId/resources/:resourceId/working-hours',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "STAFF"]),
    validateSchema(timeSchema.workingHoursSchema),
    asyncHandler(timeController.createWorkingHoursController)
)


// update working hours
router.patch('/:tenantId/working-hours/:workingHoursId',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "STAFF"]),
    validateSchema(timeSchema.UpdateWorkingSchema),
    asyncHandler(timeController.updateWorkingHoursController)
)


// get working hours
router.get('/:tenantId/resources/:resourceId/working-hours',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    asyncHandler(timeController.getWorkingHoursController)
)


// create time off
router.post('/:tenantId/resources/:resourceId/time-off',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "STAFF"]),
    validateSchema(timeSchema.TimeOffSchema),
    asyncHandler(timeController.timeOffController)
)


// remove time off
router.delete('/:tenantId/time-off/:timeOffId',
    asyncHandler(protect),
    asyncHandler(requireTenantMembership),
    requireTenantRole(["OWNER", "STAFF"]),
    asyncHandler(timeController.removeTimeOffController)
)








export default router;