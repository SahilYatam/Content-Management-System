import type { Request, Response } from "express";

import { ApiError, ApiResponse, asyncHandler } from "../../shared/index.js";

import { auditLogService } from "./auditLog.service.js";
import { auditLogQuerySchema } from "./auditLog.validation.js";

const getAuditLogId = (req: Request): string => {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;

    if (!id) {
        throw new ApiError(400, "Audit log ID is required");
    }

    return id;
};

const findAuditLogs = asyncHandler(async (req: Request, res: Response) => {
    // Runtime validation and transformation of query parameters.
    const query = auditLogQuerySchema.parse(req.query);

    const result = await auditLogService.findAuditLogs(query);

    return res
        .status(200)
        .json(new ApiResponse(200, result, "Audit logs fetched successfully"));
});

const findAuditLogById = asyncHandler(async (req: Request, res: Response) => {
    const id = getAuditLogId(req);

    const auditLog = await auditLogService.findAuditLogById(id);

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { auditLog },
                "Audit log fetched successfully",
            ),
        );
});

export const auditLogController = {
    findAuditLogs,
    findAuditLogById,
};
