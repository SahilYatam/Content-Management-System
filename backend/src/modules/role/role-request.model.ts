import { HydratedDocument, model, Schema, Types } from "mongoose";
import { USER_ROLE } from "../user/user.model.js";

export const REQUESTABLE_ROLE = {
    EDITOR: USER_ROLE.EDITOR,
    ADMIN: USER_ROLE.ADMIN,
} as const;

export type RequestableRole =
    (typeof REQUESTABLE_ROLE)[keyof typeof REQUESTABLE_ROLE];

export const ROLE_REQUEST_STATUS = {
    PENDING: "pending",
    APPROVED: "approved",
    REJECTED: "rejected",
} as const;

export type RoleRequestStatus =
    (typeof ROLE_REQUEST_STATUS)[keyof typeof ROLE_REQUEST_STATUS];

export interface IRoleRequest {
    userId: Types.ObjectId;
    requestedRole: RequestableRole;
    reason: string;
    status: RoleRequestStatus;
    reviewedAt: Date | null;
    reviewedBy: Types.ObjectId | null;
    reviewReason: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export type RoleRequestDocument = HydratedDocument<IRoleRequest>;

const roleRequestSchema = new Schema<IRoleRequest>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        requestedRole: {
            type: String,
            enum: Object.values(REQUESTABLE_ROLE),
            required: true,
        },

        reason: {
            type: String,
            required: true,
            trim: true,
        },

        status: {
            type: String,
            enum: Object.values(ROLE_REQUEST_STATUS),
            default: ROLE_REQUEST_STATUS.PENDING,
            required: true,
        },

        reviewedAt: {
            type: Date,
            default: null,
        },

        reviewedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        reviewReason: {
            type: String,
            default: null,
            trim: true,
        },
    },
    { timestamps: true },
);

// Retrieve a user's complete role request history.
roleRequestSchema.index({ userId: 1 });

// Retrieve requests by status, newest first.
roleRequestSchema.index({ status: 1, createdAt: -1 });

// Prevent duplicate pending requests for the same role.
roleRequestSchema.index(
    { userId: 1, requestedRole: 1, status: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: ROLE_REQUEST_STATUS.PENDING,
        },
    },
);

export const RoleRequest = model<IRoleRequest>(
    "RoleRequest",
    roleRequestSchema,
);
