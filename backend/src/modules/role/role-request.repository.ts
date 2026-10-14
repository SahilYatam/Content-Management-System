import { Types } from "mongoose";
import type { ClientSession } from "mongoose";

import {
    IRoleRequest,
    RoleRequest,
    RoleRequestDocument,
    ROLE_REQUEST_STATUS,
    RoleRequestStatus,
} from "./role-request.model.js";

export type RoleRequestLean = IRoleRequest & {
    _id: Types.ObjectId;
};

// Fields a user is allowed to provide when creating a request.
export type CreateRoleRequestInput = Pick<
    IRoleRequest,
    "userId" | "requestedRole" | "reason"
>;

// Only approved or rejected are valid review decisions.
type ReviewDecision =
    | typeof ROLE_REQUEST_STATUS.APPROVED
    | typeof ROLE_REQUEST_STATUS.REJECTED;

export type ReviewRoleRequestInput = {
    status: ReviewDecision;
    reviewedBy: Types.ObjectId;
    reviewReason: string | null;
};

type RequesterSummary = {
    _id: Types.ObjectId;
    name: string;
    username: string;
    email: string;
};

// The requester is populated when admins view pending requests.
export type RoleRequestWithRequester = Omit<RoleRequestLean, "userId"> & {
    userId: RequesterSummary | null;
};

type PaginationInput = {
    page: number;
    limit: number;
};

// Creates a new request using the user ID, requested role, and reason. Mongoose fills in the default status (pending), the review fields (null), and timestamps.

const createRoleRequest = async (
    input: CreateRoleRequestInput,
    session?: ClientSession,
): Promise<RoleRequestDocument> => {
    const request = new RoleRequest(input);

    return request.save(session ? { session } : {});
};

// Finds a specific request. The service can use it to check which user made the request, which role they requested, and whether the request is still pending.

const findRoleRequestById = async (
    id: string | Types.ObjectId,
    session?: ClientSession,
): Promise<RoleRequestLean | null> => {
    const query = RoleRequest.findById(id);

    if (session) {
        query.session(session);
    }

    return query.lean<RoleRequestLean>().exec();
};

// Retrieves the logged-in user's request history, newest first. The service must use the authenticated user's ID, not an arbitrary ID supplied by the client.

const findRoleRequestByUserId = async (
    userId: string | Types.ObjectId,
): Promise<RoleRequestLean[]> => {
    return RoleRequest.find({ userId })
        .sort({ createdAt: -1 })
        .lean<RoleRequestLean[]>()
        .exec();
};

// Retrieves pending requests for the admin dashboard. It also returns the requester's name, username, and email through populate(), along with the total count for pagination.

const findPendingRoleRequests = async ({
    page,
    limit,
}: PaginationInput): Promise<{
    requests: RoleRequestWithRequester[];
    total: number;
    page: number;
    limit: number;
}> => {
    const filter = {
        status: ROLE_REQUEST_STATUS.PENDING,
    };

    const skip = (page - 1) * limit;

    const [requests, total] = await Promise.all([
        RoleRequest.find(filter)
            .populate<{
                userId: RequesterSummary | null;
            }>("userId", "name username email")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean<RoleRequestWithRequester[]>()
            .exec(),

        RoleRequest.countDocuments(filter).exec(),
    ]);

    return {
        requests,
        total,
        page,
        limit,
    };
};

// Updates a request to approved or rejected, recording the reviewer and review time. Crucially, the database query only matches requests whose current status is pending.

const reviewPendingRoleRequest = async (
    id: string | Types.ObjectId,
    input: ReviewRoleRequestInput,
    session?: ClientSession,
): Promise<RoleRequestLean | null> => {
    return RoleRequest.findOneAndUpdate(
        {
            _id: id,
            status: ROLE_REQUEST_STATUS.PENDING,
        },
        {
            $set: {
                status: input.status,
                reviewedBy: input.reviewedBy,
                reviewReason: input.reviewReason,
                reviewedAt: new Date(),
            },
        },
        {
            new: true,
            runValidators: true,
            ...(session ? { session } : {}),
        },
    )
        .lean<RoleRequestLean>()
        .exec();
};

export const roleRequestRepo = {
    createRoleRequest,
    findRoleRequestById,
    findRoleRequestByUserId,
    findPendingRoleRequests,
    reviewPendingRoleRequest,
};
