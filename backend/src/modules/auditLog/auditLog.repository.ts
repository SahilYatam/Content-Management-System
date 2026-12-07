import type { ClientSession,  } from "mongoose";

import {
    AuditAction,
    AuditEntityType,
    AuditLog,
    type AuditLogDocument,
    type IAuditLog,
} from "./auditLog.model.js";
import { Types } from "mongoose";
import type { QueryFilter } from "mongoose";

export type AuditLogLean = IAuditLog & {
    _id: Types.ObjectId;
};

export type CreateAuditLogInput = Pick<
    IAuditLog,
    "actorUserId" | "action" | "entityType" | "entityId"
> & {
    metadata?: IAuditLog["metadata"];
};

export interface AuditLogFilter {
    actorUserId?: Types.ObjectId;
    action?: AuditAction;
    entityType?: AuditEntityType;
    entityId?: Types.ObjectId;
    from?: Date;
    to?: Date;
}

export interface AuditLogPagination {
    page: number;
    limit: number;
}

const createAuditLog = async (
    input: CreateAuditLogInput,
    dbSession?: ClientSession,
): Promise<AuditLogDocument> => {
    const auditLog = new AuditLog({
        ...input,
        metadata: input.metadata ?? null,
    });

    return auditLog.save(dbSession ? { session: dbSession } : {});
};

const buildAuditLogQuery = (
    filters: AuditLogFilter,
): QueryFilter<IAuditLog> => {
    const query: QueryFilter<IAuditLog> = {};

    if (filters.actorUserId) query.actorUserId = filters.actorUserId;
    if (filters.action) query.action = filters.action;
    if (filters.entityType) query.entityType = filters.entityType;
    if (filters.entityId) query.entityId = filters.entityId;

    if (filters.from || filters.to) {
        query.createdAt = {
            ...(filters.from && { $gte: filters.from }),
            ...(filters.to && { $lte: filters.to }),
        };
    }

    return query;
};

const findAuditLogById = async (
    id: Types.ObjectId | string,
): Promise<AuditLogLean | null> => {
    return AuditLog.findById(id).lean<AuditLogLean>().exec();
};

const findAuditLogs = async (
    filters: AuditLogFilter,
    pagination: AuditLogPagination,
): Promise<AuditLogLean[]> => {
    const { page, limit } = pagination;

    return AuditLog.find(buildAuditLogQuery(filters))
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<AuditLogLean[]>()
        .exec();
};

const countAuditLogs = async (filters: AuditLogFilter): Promise<number> => {
    return AuditLog.countDocuments(buildAuditLogQuery(filters)).exec();
};

export const auditLogRepo = {
    createAuditLog,
    findAuditLogById,
    findAuditLogs,
    countAuditLogs,
};
