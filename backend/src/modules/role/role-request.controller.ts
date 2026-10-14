import type { Request, Response } from "express";
import { Types } from "mongoose";

import { ApiError, ApiResponse, asyncHandler } from "../../shared/index.js";

import type { UserSummary } from "../user/user.repository.js";
import { roleRequestService } from "./role-request.service.js";

import type {
    CreateRoleRequestBody,
    ReviewRoleRequestBody,
} from "./role-request.validation.js";

const getAuthenticatedUser = (req: Request): UserSummary => {
    if (!req.user) {
        throw new ApiError(401, "Unauthorized");
    }

    return req.user;
};

const parseQueryInteger = (
    value: unknown,
    defaultValue: number,
    fieldName: string,
    max: number,
): number => {
    if (value === undefined) {
        return defaultValue;
    }

    if (typeof value !== "string" || value.trim() === "") {
        throw new ApiError(400, `Invalid ${fieldName}`);
    }

    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < 1 || parsed > max) {
        throw new ApiError(400, `${fieldName} must be between 1 and ${max}`);
    }

    return parsed;
};

const createRequest = asyncHandler(async (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    const input = req.body as CreateRoleRequestBody;

    const request = await roleRequestService.createRequest(user._id, input);

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                { request },
                "Role request submitted successfully",
            ),
        );
});

const getMyRequests = asyncHandler(async (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);

    const requests = await roleRequestService.getMyRequests(user._id);

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { requests },
                "Role requests retrieved successfully",
            ),
        );
});

// GET /role-requests?page=1&limit=10
const getPendingRequests = asyncHandler(async (req: Request, res: Response) => {
    const admin = getAuthenticatedUser(req);

    const page = parseQueryInteger(req.query.page, 1, "page", 1_000_000);

    const limit = parseQueryInteger(req.query.limit, 10, "limit", 50);

    const result = await roleRequestService.getPendingRequests(admin._id, {
        page,
        limit,
    });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                result,
                "Pending requests retrieved successfully",
            ),
        );
});

const reviewRequest = asyncHandler(async (req: Request, res: Response) => {
    const admin = getAuthenticatedUser(req);
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;

    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
        throw new ApiError(400, "Invalid role request ID");
    }

    const input = req.body as ReviewRoleRequestBody;

    const request = await roleRequestService.reviewRequest(
        id,
        admin._id,
        input,
    );

    return res
        .status(200)
        .json(
            new ApiResponse(200, { request }, `Role request ${input.status}`),
        );
});

export const roleRequestController = {
    createRequest,
    getMyRequests,
    getPendingRequests,
    reviewRequest,
};
