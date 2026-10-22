import type { Request, Response } from "express";
import { Types } from "mongoose";

import {
    ApiError,
    ApiResponse,
    asyncHandler,
} from "../../shared/index.js";

import { categoryService } from "./category.service.js";

import type {
    CreateCategoryBody,
    UpdateCategoryBody,
} from "./category.validation.js";

const createCategory = asyncHandler(
    async (req: Request, res: Response) => {
        const input = req.body as CreateCategoryBody;

        const category = await categoryService.createCategory(input);

        return res
            .status(201)
            .json(
                new ApiResponse(
                    201,
                    { category },
                    "Category created successfully",
                ),
            );
    },
);

// GET /categories
const getAllCategories = asyncHandler(
    async (_req: Request, res: Response) => {
        const categories = await categoryService.getAllCategories();

        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    { categories },
                    "Categories retrieved successfully",
                ),
            );
    },
);

// GET /categories/:id
const getCategoryById = asyncHandler(
    async (req: Request, res: Response) => {

        const rawId = req.params.id;
        const id = Array.isArray(rawId) ? rawId[0] : rawId;

        if (!id || !Types.ObjectId.isValid(id)) {
            throw new ApiError(400, "Invalid category ID");
        }

        const category = await categoryService.getCategoryById(id);

        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    { category },
                    "Category retrieved successfully",
                ),
            );
    },
);

// GET /categories/slug/:slug
const getCategoryBySlug = asyncHandler(
    async (req: Request, res: Response) => {
        const rawSlug = req.params.slug;
        const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug;

        if (typeof slug !== "string" || !slug.trim()) {
            throw new ApiError(400, "Invalid category slug");
        }

        if (!slug) {
            throw new ApiError(400, "Category slug is required");
        }

        const category = await categoryService.getCategoryBySlug(slug);

        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    { category },
                    "Category retrieved successfully",
                ),
            );
    },
);

// PATCH /categories/:id
const updateCategory = asyncHandler(
    async (req: Request, res: Response) => {
        const rawId = req.params.id;
        const id = Array.isArray(rawId) ? rawId[0] : rawId;

        if (!id || !Types.ObjectId.isValid(id)) {
            throw new ApiError(400, "Invalid category ID");
        }

        const input = req.body as UpdateCategoryBody;

        const category = await categoryService.updateCategory(id, input);

        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    { category },
                    "Category updated successfully",
                ),
            );
    },
);

// DELETE /categories/:id
const deleteCategory = asyncHandler(
    async (req: Request, res: Response) => {
        const rawId = req.params.id;
        const id = Array.isArray(rawId) ? rawId[0] : rawId;

        if (!id || !Types.ObjectId.isValid(id)) {
            throw new ApiError(400, "Invalid category ID");
        }

        const result = await categoryService.deleteCategory(id);

        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    {},
                    result.message,
                ),
            );
    },
);

export const categoryController = {
    createCategory,
    getAllCategories,
    getCategoryById,
    getCategoryBySlug,
    updateCategory,
    deleteCategory,
};

