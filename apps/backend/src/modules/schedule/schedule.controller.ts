import { Request, Response } from 'express';
import * as workingHourService from "./schedule.service.js"
import { AppError } from '../../utils/app-error.js';

// create working hours controller
export async function createWorkingHoursController(
    req: Request,
    res: Response
) {
    const tenantId = req.params.tenantId
    const resourceId = req.params.resourceId
    const data = req.body

    if (typeof tenantId != "string" || typeof resourceId != "string") {
        throw new AppError("Invalid tenant Id or resource Id", 400)
    }

    const workingHours = await workingHourService.workingHours(
        tenantId,
        resourceId,
        data
    )

    res.status(201).json({
        success: true,
        data: workingHours
    })
}


// update working hours controller
export async function updateWorkingHoursController(
    req: Request,
    res: Response
) {
    const tenantId = req.params.tenantId
    const workingHoursId = req.params.workingHoursId
    const data = req.body

    if (typeof tenantId != "string" || typeof workingHoursId != "string") {
        throw new AppError("Invalid tenant Id or workingHours Id", 400)
    }

    const updatedWorkingHours = await workingHourService.updateWorkingHours(
        tenantId,
        workingHoursId,
        data
    )

    res.status(200).json({
        success: true,
        data: updatedWorkingHours
    })

}


// get working hours controller
export async function getWorkingHoursController(
    req: Request,
    res: Response
) {

    const tenantId = req.params.tenantId
    const resourceId = req.params.resourceId

    if (typeof tenantId != "string" || typeof resourceId != "string") {
        throw new AppError("Invalid tenant Id or resource Id", 400)
    }

    const workingHours = await workingHourService.getWorkingHours(
        tenantId,
        resourceId
    )

    res.status(200).json({
        success: true,
        data: workingHours
    })

}



// time off controller 
export async function timeOffController(
    req: Request,
    res: Response
) {
    const tenantId = req.params.tenantId
    const resourceId = req.params.resourceId
    const data = req.body

    if (typeof tenantId != "string" || typeof resourceId != "string") {
        throw new AppError("Invalid tenant Id or resource Id", 400)
    }

    const timeOff = await workingHourService.timeOff(
        tenantId,
        resourceId,
        data
    )

    res.status(201).json({
        success: true,
        data: timeOff
    })
}


// remove time off controller
export async function removeTimeOffController(
    req: Request,
    res: Response
) {
    const tenantId = req.params.tenantId
    const timeOffId = req.params.timeOffId

    if (typeof tenantId != "string" || typeof timeOffId != "string") {
        throw new AppError("Invalid tenant Id or timeOff Id", 400)
    }

    const removedTimeOff = await workingHourService.removeTimeOff(
        tenantId,
        timeOffId
    )

    res.status(200).json({
        success: true,
        data: removedTimeOff
    })
}