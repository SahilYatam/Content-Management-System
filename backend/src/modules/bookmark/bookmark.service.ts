import { Types } from "mongoose";
import { ApiError } from "../../shared/index.js";
import { articleRepo } from "../article/article.repository.js";
import { ARTICLE_STATUS } from "../article/article.model.js";
import { bookmarkRepo } from "./bookmark.repository.js";

const toObjectId = (
    id: Types.ObjectId | string,
    fieldName: string,
): Types.ObjectId => {
    if (!Types.ObjectId.isValid(id)) {
        throw new ApiError(400, `Invalid ${fieldName}`);
    }

    return new Types.ObjectId(id);
};

const createBookmark = async (
    userId: Types.ObjectId | string,
    articleId: Types.ObjectId | string,
) => {
    const validUserId = toObjectId(userId, "user ID");
    const validArticleId = toObjectId(articleId, "article ID");

    const article = await articleRepo.findArticleById(validArticleId);

    if (!article || article.status !== ARTICLE_STATUS.PUBLISHED) {
        throw new ApiError(404, "Published article not found");
    }

    const existingBookmark = await bookmarkRepo.findBookmarkByUserAndArticle(
        validUserId,
        validArticleId,
    );

    if (existingBookmark) {
        throw new ApiError(409, "Article is already bookmarked");
    }

    try {
        return await bookmarkRepo.createBookmark({
            userId: validUserId,
            articleId: validArticleId,
        });
    } catch (error: unknown) {
        // Handle concurrent requests that pass the check at the same time.
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === 11000
        ) {
            throw new ApiError(409, "Article is already bookmarked");
        }

        throw error;
    }
};

const findBookmarkById = async (
    id: Types.ObjectId | string,
    userId: Types.ObjectId | string,
) => {
    const validId = toObjectId(id, "bookmark ID");
    const validUserId = toObjectId(userId, "user ID");

    const bookmark = await bookmarkRepo.findBookmarkById(validId, validUserId);

    if (!bookmark) {
        throw new ApiError(404, "Bookmark not found");
    }

    return bookmark;
};

const findBookmarksByUserId = async (userId: Types.ObjectId | string) => {
    const validUserId = toObjectId(userId, "user ID");

    return bookmarkRepo.findBookmarksByUserId(validUserId);
};

const deleteBookmarkById = async (
    id: Types.ObjectId | string,
    userId: Types.ObjectId | string,
) => {
    const validId = toObjectId(id, "bookmark ID");
    const validUserId = toObjectId(userId, "user ID");

    const bookmark = await bookmarkRepo.deleteBookmarkById(
        validId,
        validUserId,
    );

    if (!bookmark) {
        throw new ApiError(404, "Bookmark not found");
    }

    return { message: "Bookmark removed successfully" };
};

export const bookmarkService = {
    createBookmark,
    findBookmarkById,
    findBookmarksByUserId,
    deleteBookmarkById,
};
