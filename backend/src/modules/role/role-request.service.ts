import mongoose, { Types } from "mongoose";
import { ApiError } from "../../shared/index.js";

import { USER_ROLE, USER_STATUS, type UserRole } from "../user/user.model.js";
import { userRepo } from "../user/user.repository.js";

import { AUDIT_ACTION, AUDIT_ENTITY_TYPE } from "../auditLog/auditLog.model.js";

import { ROLE_REQUEST_STATUS } from "./role-request.model.js";

import {
    roleRequestRepo,
    type CreateRoleRequestInput,
} from "./role-request.repository.js";

import { auditLogService } from "../auditLog/auditLog.service.js";

type CreateRequestData = Omit<CreateRoleRequestInput, "userId">;

type ReviewRequestData = {
    status:
        | typeof ROLE_REQUEST_STATUS.APPROVED
        | typeof ROLE_REQUEST_STATUS.REJECTED;

    reviewReason?: string | null;
};

type PaginationInput = {
    page: number;
    limit: number;
};

const ROLE_LEVEL: Record<UserRole, number> = {
    [USER_ROLE.MEMBER]: 0,
    [USER_ROLE.EDITOR]: 1,
    [USER_ROLE.ADMIN]: 2,
};

const isDuplicateKeyError = (error: unknown): boolean => {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
    );
};

const assertActiveAdmin = async (
    adminId: Types.ObjectId | string,
    dbSession?: mongoose.ClientSession,
) => {
    const admin = await userRepo.findUserById(adminId, dbSession);

    if (!admin) {
        throw new ApiError(401, "Unauthorized");
    }

    if (admin.status !== USER_STATUS.ACTIVE) {
        throw new ApiError(403, "Account is suspended");
    }

    if (admin.role !== USER_ROLE.ADMIN) {
        throw new ApiError(403, "Admin access required");
    }

    return admin;
};

// User submits a request for a higher role
const createRequest = async (
    userId: Types.ObjectId,
    input: CreateRequestData,
) => {
    const dbSession = await mongoose.startSession();

    try {
        const request = await dbSession.withTransaction(async () => {
            const user = await userRepo.findUserById(userId, dbSession);

            if (!user) {
                throw new ApiError(404, "User not found");
            }

            if (user.status !== USER_STATUS.ACTIVE) {
                throw new ApiError(403, "Account is suspended");
            }

            if (ROLE_LEVEL[input.requestedRole] <= ROLE_LEVEL[user.role]) {
                throw new ApiError(
                    409,
                    "You already have this role or a higher role",
                );
            }

            const createdRequest = await roleRequestRepo.createRoleRequest(
                {
                    userId,
                    requestedRole: input.requestedRole,
                    reason: input.reason,
                },
                dbSession,
            );

            await auditLogService.recordAuditEvent(
                {
                    actorUserId: userId,
                    action: AUDIT_ACTION.ROLE_REQUESTED,
                    entityType: AUDIT_ENTITY_TYPE.ROLE_REQUEST,
                    entityId: createdRequest._id,
                    metadata: {
                        requestedRole: input.requestedRole,
                    },
                },
                dbSession,
            );

            return createdRequest;
        });

        if (!request) {
            throw new ApiError(500, "Failed to create role request");
        }

        return request;
    } catch (error) {
        if (isDuplicateKeyError(error)) {
            throw new ApiError(
                409,
                "You already have a pending request for this role",
            );
        }

        throw error;
    } finally {
        await dbSession.endSession();
    }
};

// User retrieves their own request history
const getMyRequests = async (userId: Types.ObjectId) => {
    return roleRequestRepo.findRoleRequestByUserId(userId);
};

// Admin retrieves pending review queue
const getPendingRequests = async (
    adminId: Types.ObjectId,
    pagination: PaginationInput,
) => {
    await assertActiveAdmin(adminId);

    return roleRequestRepo.findPendingRoleRequests(pagination);
};

// Admin approves or rejects a request
const reviewRequest = async (
    requestId: string | Types.ObjectId,
    adminId: Types.ObjectId,
    input: ReviewRequestData,
) => {
    const dbSession = await mongoose.startSession();

    try {
        const reviewedRequest = await dbSession.withTransaction(async () => {
            await assertActiveAdmin(adminId, dbSession);

            const request = await roleRequestRepo.findRoleRequestById(
                requestId,
                dbSession,
            );

            if (!request) {
                throw new ApiError(404, "Role request not found");
            }

            if (request.status !== ROLE_REQUEST_STATUS.PENDING) {
                throw new ApiError(
                    409,
                    "This request has already been reviewed",
                );
            }

            if (request.userId.equals(adminId)) {
                throw new ApiError(403, "You cannot review your own request");
            }

            const requester = await userRepo.findUserById(
                request.userId,
                dbSession,
            );

            if (!requester) {
                throw new ApiError(404, "Requesting user not found");
            }

            const reviewReason = input.reviewReason?.trim() || null;

            // Only approval changes the user's current role
            if (input.status === ROLE_REQUEST_STATUS.APPROVED) {
                if (requester.status !== USER_STATUS.ACTIVE) {
                    throw new ApiError(409, "Cannot promote a suspended user");
                }

                if (
                    ROLE_LEVEL[request.requestedRole] <=
                    ROLE_LEVEL[requester.role]
                ) {
                    throw new ApiError(
                        409,
                        "The user's role has already changed",
                    );
                }

                const updatedUser = await userRepo.updateUserRole(
                    requester._id,
                    request.requestedRole,
                    dbSession,
                );

                if (!updatedUser) {
                    throw new ApiError(404, "Requesting user not found");
                }
            }

            const updatedRequest =
                await roleRequestRepo.reviewPendingRoleRequest(
                    request._id,
                    {
                        status: input.status,
                        reviewedBy: adminId,
                        reviewReason,
                    },
                    dbSession,
                );

            if (!updatedRequest) {
                throw new ApiError(
                    409,
                    "This request has already been reviewed",
                );
            }

            const action =
                input.status === ROLE_REQUEST_STATUS.APPROVED
                    ? AUDIT_ACTION.ROLE_APPROVED
                    : AUDIT_ACTION.ROLE_REJECTED;

            await auditLogService.recordAuditEvent(
                {
                    actorUserId: adminId,
                    action,
                    entityType: AUDIT_ENTITY_TYPE.ROLE_REQUEST,
                    entityId: request._id,
                    metadata: {
                        requestedRole: request.requestedRole,
                    },
                },
                dbSession,
            );

            return updatedRequest;
        });

        if (!reviewedRequest) {
            throw new ApiError(500, "Failed to review role request");
        }

        return reviewedRequest;
    } finally {
        await dbSession.endSession();
    }
};

export const roleRequestService = {
    createRequest,
    getMyRequests,
    getPendingRequests,
    reviewRequest,
};
