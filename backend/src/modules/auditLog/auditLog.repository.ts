import type { ClientSession } from "mongoose";
import {
    AuditLog,
    type AuditLogDocument,
    type IAuditLog,
} from "./auditLog.model.js";

export type CreateAuditLogInput = Pick<
    IAuditLog,
    "actorUserId" | "action" | "entityType" | "entityId"
> & {
    metadata?: IAuditLog["metadata"];
};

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

export const auditLogRepo = {
    createAuditLog,
};
