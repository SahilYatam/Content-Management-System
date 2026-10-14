import { z } from "zod";

import {
    REQUESTABLE_ROLE,
    ROLE_REQUEST_STATUS,
} from "./role-request.model.js";

export const createRoleRequestSchema = z.object({
    requestedRole: z.enum([
        REQUESTABLE_ROLE.EDITOR,
        REQUESTABLE_ROLE.ADMIN,
    ]),

    reason: z
        .string()
        .trim()
        .min(10, "Reason must be at least 10 characters")
        .max(1000, "Reason cannot exceed 1000 characters"),
}).strict();

export const reviewRoleRequestSchema = z.object({
    status: z.enum([
        ROLE_REQUEST_STATUS.APPROVED,
        ROLE_REQUEST_STATUS.REJECTED,
    ]),

    reviewReason: z
        .string()
        .trim()
        .max(500, "Review reason cannot exceed 500 characters")
        .nullable()
        .optional(),
}).strict();

export type CreateRoleRequestBody =
    z.infer<typeof createRoleRequestSchema>;

export type ReviewRoleRequestBody =
    z.infer<typeof reviewRoleRequestSchema>;