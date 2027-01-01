import { Types } from "mongoose";
import {
    Article,
    ARTICLE_STATUS,
    ArticleDocument,
    ArticleStatus,
    IArticle,
} from "./article.model.js";

export type ArticleLean = IArticle & {
    _id: Types.ObjectId;
};

const existsByCategoryId = async (
    categoryId: string | Types.ObjectId,
): Promise<boolean> => {
    const article = await Article.exists({ categoryId });

    return Boolean(article);
};

export interface CreateArticleInput {
    userId: Types.ObjectId | string;
    categoryId: Types.ObjectId | string;
    title: string;
    slug: string;
    description: string;
    content: string;
    coverImage?: string;
}

export type PublicArticleLean = Omit<
    ArticleLean,
    "userId" | "categoryId"
> & {
    userId: {
        _id: Types.ObjectId;
        name: string;
        username: string;
    } | null;

    categoryId: {
        _id: Types.ObjectId;
        name: string;
        slug: string;
    } | null;
};

const createArticle = async (
    input: CreateArticleInput,
): Promise<ArticleDocument> => {
    return Article.create(input);
};

export interface UpdateArticleInput {
    title?: string;
    slug?: string;
    description?: string;
    content?: string;
    coverImage?: string;
}

const updateArticle = async (
    id: Types.ObjectId | string,
    input: UpdateArticleInput,
): Promise<ArticleDocument | null> => {
    return Article.findByIdAndUpdate(
        id,
        { $set: input },
        { new: true, runValidators: true },
    ).exec();
};

const findPublishedArticles = async (): Promise<PublicArticleLean[]> => {
    return Article.find({
        status: ARTICLE_STATUS.PUBLISHED,
    })
        .populate("userId", "name username")
        .populate("categoryId", "name slug")
        .sort({ publishedAt: -1, createdAt: -1 })
        .lean<PublicArticleLean[]>()
        .exec();
};

const findArticleById = async (
    id: Types.ObjectId | string,
): Promise<ArticleLean | null> => {
    return Article.findById(id).lean<ArticleLean>().exec();
};

const findArticleBySlug = async (
    slug: string,
): Promise<PublicArticleLean | null> => {
    return Article.findOne({
        slug,
        status: ARTICLE_STATUS.PUBLISHED,
    })
        .populate("userId", "name username")
        .populate("categoryId", "name slug")
        .lean<PublicArticleLean>()
        .exec();
};

const findArticlesByAuthor = async (
    userId: Types.ObjectId | string,
): Promise<ArticleLean[]> => {
    return Article.find({ userId })
        .sort({ createdAt: -1 })
        .lean<ArticleLean[]>()
        .exec();
};

const findArticlesByStatus = async (
    status: ArticleStatus,
): Promise<ArticleLean[]> => {
    return Article.find({ status })
        .sort({ createdAt: -1 })
        .lean<ArticleLean[]>()
        .exec();
};

const deleteArticleById = async (
    id: Types.ObjectId | string,
): Promise<ArticleDocument | null> => {
    return Article.findByIdAndDelete(id).exec();
};

export const articleRepo = {
    findPublishedArticles,
    existsByCategoryId,
    createArticle,
    updateArticle,
    findArticleById,
    findArticleBySlug,
    findArticlesByAuthor,
    findArticlesByStatus,
    deleteArticleById,
};
