
import type { Request, Response } from "express";
import { Types } from "mongoose";

import {
    ApiError,
    ApiResponse,
    asyncHandler,
} from "../../shared/index.js";

import { articleService } from "./article.service.js";

import type {
    CreateArticleBody,
    UpdateArticleBody,
} from "./article.validation.js";

import { ARTICLE_STATUS } from "./article.model.js";
import type { ArticleStatus } from "./article.model.js";
import { getAuthenticatedUserId } from "../user/user.controller.js";

const getArticleId = (req: Request): string => {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;

    if (!id || !Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid article ID");
    }

    return id;
};


const createArticle = asyncHandler(
    async (req: Request, res: Response) => {
        const input = req.body as CreateArticleBody;
        const userId = getAuthenticatedUserId(req);

        const article = await articleService.createArticle(
            userId,
            input,
        );

        return res.status(201).json(
            new ApiResponse(
                201,
                { article },
                "Article created successfully",
            ),
        );
    },
);

const updateArticle = asyncHandler(
    async (req: Request, res: Response) => {
        const input = req.body as UpdateArticleBody;
        const id = getArticleId(req);

        const article = await articleService.updateArticle(
            id,
            input,
        );

        return res.status(200).json(
            new ApiResponse(
                200,
                { article },
                "Article updated successfully",
            ),
        );
    },
);

const findPublishedArticles = asyncHandler(
    async (_req: Request, res: Response) => {
        const articles = await articleService.findPublishedArticles();

        return res.status(200).json(
            new ApiResponse(
                200,
                { articles },
                "Published articles fetched successfully",
            ),
        );
    },
);

const findArticleById = asyncHandler(
    async (req: Request, res: Response) => {
        const id = getArticleId(req);

        const article = await articleService.findArticleById(id);

        return res.status(200).json(
            new ApiResponse(
                200,
                { article },
                "Article fetched successfully",
            ),
        );
    },
);

const findArticleBySlug = asyncHandler(
    async (req: Request, res: Response) => {
        const slug = req.query.slug;

        if (typeof slug !== "string" || !slug.trim()) {
            throw new ApiError(400, "A valid article slug is required");
        }

        const article = await articleService.findArticleBySlug(
            slug.trim(),
        );

        return res.status(200).json(
            new ApiResponse(
                200,
                { article },
                "Article fetched successfully",
            ),
        );
    },
);

const findArticleByStatus = asyncHandler(
    async (req: Request, res: Response) => {
        const status = req.query.status;

        if (typeof status !== "string") {
            throw new ApiError(400, "A valid article status is required");
        }

        const validStatuses = Object.values(ARTICLE_STATUS);

        if (!validStatuses.includes(status as ArticleStatus)) {
            throw new ApiError(400, "Invalid article status");
        }

        const articles = await articleService.findArticlesByStatus(
            status as ArticleStatus,
        );

        return res.status(200).json(
            new ApiResponse(
                200,
                { articles },
                "Articles fetched successfully",
            ),
        );
    },
);

const findArticlesByAuthor = asyncHandler(
    async (req: Request, res: Response) => {
        const userId = getAuthenticatedUserId(req);

        const articles = await articleService.findArticlesByAuthor(
            userId,
        );

        return res.status(200).json(
            new ApiResponse(
                200,
                { articles },
                "Author articles fetched successfully",
            ),
        );
    },
);

const deleteArticleById = asyncHandler(
    async (req: Request, res: Response) => {
        const id = getArticleId(req);

        const { message } = await articleService.deleteArticleById(id);

        return res.status(200).json(
            new ApiResponse(200, {}, message),
        );
    },
);

export const articleController = {
    createArticle,
    updateArticle,
    findPublishedArticles,
    findArticleById,
    findArticleBySlug,
    findArticleByStatus,
    findArticlesByAuthor,
    deleteArticleById,
};
