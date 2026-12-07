import { Types } from "mongoose";
import type { ClientSession } from "mongoose";

import { ApiError } from "../../shared/index.js";
import {
    auditLogRepo,
    type AuditLogFilter,
    type AuditLogPagination,
    type CreateAuditLogInput,
} from "./auditLog.repository.js";
import type { AuditAction, AuditEntityType } from "./auditLog.model.js";

export interface FindAuditLogsInput {
    actorUserId?: string;
    action?: AuditAction;
    entityType?: AuditEntityType;
    entityId?: string;
    from?: Date;
    to?: Date;
    page: number;
    limit: number;
}

const toObjectId = (id: string, fieldName: string): Types.ObjectId => {
    if (!Types.ObjectId.isValid(id)) {
        throw new ApiError(400, `Invalid ${fieldName}`);
    }

    return new Types.ObjectId(id);
};

// Internal write operation used by other modules.
const recordAuditEvent = async (
    input: CreateAuditLogInput,
    dbSession?: ClientSession,
) => {
    return auditLogRepo.createAuditLog(input, dbSession);
};

const findAuditLogById = async (id: string) => {
    const validId = toObjectId(id, "audit log ID");

    const auditLog = await auditLogRepo.findAuditLogById(validId);

    if (!auditLog) {
        throw new ApiError(404, "Audit log not found");
    }

    return auditLog;
};

const findAuditLogs = async (input: FindAuditLogsInput) => {
    const filters: AuditLogFilter = {
        ...(input.actorUserId && {
            actorUserId: toObjectId(input.actorUserId, "actor user ID"),
        }),
        ...(input.action && { action: input.action }),
        ...(input.entityType && { entityType: input.entityType }),
        ...(input.entityId && {
            entityId: toObjectId(input.entityId, "entity ID"),
        }),
        ...(input.from && { from: input.from }),
        ...(input.to && { to: input.to }),
    };

    const pagination: AuditLogPagination = {
        page: input.page,
        limit: input.limit,
    };

    const [auditLogs, total] = await Promise.all([
        auditLogRepo.findAuditLogs(filters, pagination),
        auditLogRepo.countAuditLogs(filters),
    ]);

    return {
        auditLogs,
        pagination: {
            page: input.page,
            limit: input.limit,
            total,
            totalPages: Math.ceil(total / input.limit),
        },
    };
};

export const auditLogService = {
    recordAuditEvent,
    findAuditLogById,
    findAuditLogs,
};
