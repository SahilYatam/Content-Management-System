
import { z } from "zod";
import {
    AUDIT_ACTION,
    AUDIT_ENTITY_TYPE,
    type AuditAction,
    type AuditEntityType,
} from "./auditLog.model.js";

const objectIdSchema = z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const auditActionSchema = z.custom<AuditAction>(
    (value) =>
        typeof value === "string" &&
        Object.values(AUDIT_ACTION).includes(value as AuditAction),
    { message: "Invalid audit action" },
);

const auditEntityTypeSchema = z.custom<AuditEntityType>(
    (value) =>
        typeof value === "string" &&
        Object.values(AUDIT_ENTITY_TYPE).includes(value as AuditEntityType),
    { message: "Invalid audit entity type" },
);

// Accept date-only values (YYYY-MM-DD) and valid date-time strings.
const isValidDateInput = (value: string): boolean => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const date = new Date(`${value}T00:00:00.000Z`);

        return (
            !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value
        );
    }

    return !Number.isNaN(Date.parse(value));
};

const fromDateSchema = z
    .string()
    .refine(isValidDateInput, "Invalid start date")
    .transform((value) => new Date(value));

const toDateSchema = z
    .string()
    .refine(isValidDateInput, "Invalid end date")
    .transform((value) => {
        const date = new Date(value);

        // Include the entire day when the user supplies YYYY-MM-DD.
        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            date.setUTCHours(23, 59, 59, 999);
        }

        return date;
    });

export const auditLogQuerySchema = z
    .object({
        page: z.coerce.number().int().min(1).default(1),

        limit: z.coerce.number().int().min(1).max(100).default(20),

        actorUserId: objectIdSchema.optional(),

        action: auditActionSchema.optional(),

        entityType: auditEntityTypeSchema.optional(),

        entityId: objectIdSchema.optional(),

        from: fromDateSchema.optional(),

        to: toDateSchema.optional(),
    })
    .strict()
    .refine(
        (data) => !data.from || !data.to || data.from <= data.to,
        {
            message: "Start date cannot be later than end date",
            path: ["to"],
        },
    );

export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>;
