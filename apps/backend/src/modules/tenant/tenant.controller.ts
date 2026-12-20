import { Request, Response } from "express";
import { createTenant } from './tenant.service.js'
import { AppError } from "../../utils/app-error.js";
import * as workspaceService from "./tenant.service.js"
import { MembershipRole } from "../../generated/prisma/enums.js";
import { success } from "zod";



export async function tenantController(
    req: Request,
    res: Response
): Promise<void> {
    const id = req.user?.id
    const name = req.body.name

    if (!id) {
        throw new AppError("Unathorized request", 403)
    }

    const tenant = await createTenant(id, name)

    res.status(201).json({
        success: true,
        message: "Tenant Created successfully",
        data: {
            id: tenant.tenant.id,
            name: tenant.tenant.name,
            slug: tenant.tenant.slug,
            timezone: tenant.tenant.timezone,
            role: tenant.membership.role
        }
    })
}

export async function getTenants(
    req: Request,
    res: Response,
): Promise<void> {
    const tenants = await workspaceService.getTenants();

    res.status(200).json({
        success: true,
        data: tenants
    })
}

export async function getUsersWorkspace(
    req: Request,
    res: Response
): Promise<void> {
    const userId = req.user?.id;
    console.log(userId)

    if (typeof userId !== "string") {
        throw new AppError("Invalid user ID", 400);
    }

    const workspace = await workspaceService.getUsersWorkspace(userId);

    res.status(200).json({
        success: true,
        data: workspace
    });
}

export async function getWorkspace(
    req: Request,
    res: Response
): Promise<void> {
    const tenantId = req.params.tenantId;

    console.log(tenantId)

    if (typeof tenantId !== "string") {
        throw new AppError("Invalid tenant ID", 400);
    }

    const workspace = await workspaceService.getWorkspace(tenantId);

    res.status(200).json({
        success: true,
        data: workspace
    });
}



export async function updateWorkspace(
    req: Request,
    res: Response
): Promise<void> {
    const { tenantId } = req.params;
    const data = req.body;

    if (typeof tenantId !== "string") {
        throw new AppError("Invalid user ID", 400);
    }

    const workspace = workspaceService.updateWorkspace(tenantId, data);

    res.status(200).json({
        success: true,
        data: workspace
    });
}


export async function deleteWorkspace(
    req: Request,
    res: Response
): Promise<void> {
    const tenantId = req.params.tenantId;
    console.log(tenantId)
    if (typeof tenantId !== "string") {
        throw new AppError("Invalid tenant ID", 400);
    }



    const workspace = workspaceService.deleteWorkspace(tenantId);

    res.status(200).json({
        success: true,
        data: workspace
    });
}


// Mange Members controllers
export async function getWorkspaceMember(
    req: Request,
    res: Response
) {
    const tenantId = req.params.tenantId
    if (typeof tenantId != "string") {
        throw new AppError("Invalid tenant Id", 400)
    }
    const members = await workspaceService.getWorkspaceMember(tenantId)

    res.status(200).json({
        success: true,
        data: members
    })
}

export async function addMember(
    req: Request,
    res: Response
) {
    const member = await workspaceService.addMember(req.body)

    res.status(201).json({
        success: true,
        data: member
    })
}

export async function updateMember(
    req: Request,
    res: Response
) {
    const updatedMember = await workspaceService.updateMember(req.body);

    res.status(202).json({
        success: true,
        data: updatedMember
    })
}

export async function removeMember(
    req: Request,
    res: Response
) {
    const removedMember = await workspaceService.removeMember(req.body);
    res.status(204).json({
        success: true,
        data: removedMember
    })
}