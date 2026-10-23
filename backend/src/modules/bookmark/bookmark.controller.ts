import type { Request, Response } from "express";
import { Types } from "mongoose";
import { ApiError, ApiResponse, asyncHandler } from "../../shared/index.js";
import { bookmarkService } from "./bookmark.service.js";

const getBookmarkId = (req: Request): string => {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;

    if (!id || !Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid bookmark ID");
    }

    return id;
};

const getAuthenticatedUserId = (req: Request): Types.ObjectId | string => {
    const userId = req.user?._id;

    if (!userId) {
        throw new ApiError(401, "Authentication required");
    }

    return userId;
};

const createBookmark = asyncHandler(async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    const { articleId } = req.body as { articleId?: unknown };

    if (typeof articleId !== "string" || !Types.ObjectId.isValid(articleId)) {
        throw new ApiError(400, "A valid article ID is required");
    }

    const bookmark = await bookmarkService.createBookmark(userId, articleId);

    return res
        .status(201)
        .json(
            new ApiResponse(201, { bookmark }, "Bookmark created successfully"),
        );
});

const findBookmarkById = asyncHandler(async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    const bookmarkId = getBookmarkId(req);

    const bookmark = await bookmarkService.findBookmarkById(bookmarkId, userId);

    return res
        .status(200)
        .json(
            new ApiResponse(200, { bookmark }, "Bookmark fetched successfully"),
        );
});

const findBookmarksByUserId = asyncHandler(
    async (req: Request, res: Response) => {
        const userId = getAuthenticatedUserId(req);

        const bookmarks = await bookmarkService.findBookmarksByUserId(userId);

        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    { bookmarks },
                    "User bookmarks fetched successfully",
                ),
            );
    },
);

const deleteBookmarkById = asyncHandler(async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    const bookmarkId = getBookmarkId(req);

    const { message } = await bookmarkService.deleteBookmarkById(
        bookmarkId,
        userId,
    );

    return res.status(200).json(new ApiResponse(200, {}, message));
});

export const bookmarkController = {
    createBookmark,
    findBookmarkById,
    findBookmarksByUserId,
    deleteBookmarkById,
};
