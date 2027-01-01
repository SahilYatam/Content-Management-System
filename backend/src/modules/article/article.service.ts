import { Types } from "mongoose";
import { ApiError } from "../../shared/index.js";
import { articleRepo } from "./article.repository.js";
import type {
    CreateArticleBody,
    UpdateArticleBody,
} from "./article.validation.js";
import { generateSlug } from "../category/category.service.js";
import type { ArticleStatus } from "./article.model.js";

const createArticle = async (
    userId: Types.ObjectId | string,
    input: CreateArticleBody,
) => {
    const title = input.title.trim();
    const slug = generateSlug(title);

    if (!slug) {
        throw new ApiError(400, "Article title cannot produce a valid slug");
    }

    return articleRepo.createArticle({
        userId: new Types.ObjectId(userId),
        categoryId: new Types.ObjectId(input.categoryId),
        title,
        slug,
        description: input.description.trim(),
        content: input.content.trim(),
        ...(input.coverImage !== undefined && {
            coverImage: input.coverImage.trim(),
        }),
    });
};

const updateArticle = async (
    id: Types.ObjectId | string,
    input: UpdateArticleBody,
) => {
    const updates: {
        title?: string;
        slug?: string;
        description?: string;
        content?: string;
        coverImage?: string;
    } = {};

    if (input.title !== undefined) {
        const title = input.title.trim();
        const slug = generateSlug(title);

        if (!slug) {
            throw new ApiError(
                400,
                "Article title cannot produce a valid slug",
            );
        }

        updates.title = title;
        updates.slug = slug;
    }

    if (input.description !== undefined) {
        updates.description = input.description.trim();
    }

    if (input.content !== undefined) {
        updates.content = input.content.trim();
    }

    if (input.coverImage !== undefined) {
        updates.coverImage = input.coverImage.trim();
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "Provide at least one field to update");
    }

    const article = await articleRepo.updateArticle(id, updates);

    if (!article) {
        throw new ApiError(404, "Article not found");
    }

    return article;
};

const findPublishedArticles = async () => {
    return articleRepo.findPublishedArticles();
};

const findArticleById = async (id: Types.ObjectId | string) => {
    const article = await articleRepo.findArticleById(id);

    if (!article) {
        throw new ApiError(404, "Article not found");
    }

    return article;
};

const findArticleBySlug = async (slug: string) => {
    const article = await articleRepo.findArticleBySlug(slug);

    if (!article) {
        throw new ApiError(404, "Article not found");
    }

    return article;
};

const findArticlesByStatus = async (status: ArticleStatus) => {
    return articleRepo.findArticlesByStatus(status);
};

const findArticlesByAuthor = async (userId: Types.ObjectId | string) => {
    return articleRepo.findArticlesByAuthor(userId);
};

const deleteArticleById = async (id: Types.ObjectId | string) => {
    const article = await articleRepo.deleteArticleById(id);

    if (!article) {
        throw new ApiError(404, "Article not found");
    }

    return {
        message: "Article deleted successfully",
    };
};

export const articleService = {
    createArticle,
    updateArticle,
    findPublishedArticles,
    findArticleById,
    findArticleBySlug,
    findArticlesByStatus,
    findArticlesByAuthor,
    deleteArticleById,
};
