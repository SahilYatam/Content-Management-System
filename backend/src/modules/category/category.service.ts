import { Types } from "mongoose";
import { categoryRepo } from "./category.repository.js";
import { ApiError } from "../../shared/index.js";
import type {
    CreateCategoryBody,
    UpdateCategoryBody,
} from "./category.validation.js";
import { articleRepo } from "../article/article.repository.js";

export const generateSlug = (name: string): string => {
    return name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
};

const isDuplicateKeyError = (error: unknown): boolean => {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
    );
};

const createCategory = async (input: CreateCategoryBody) => {
    const name = input.name.trim();
    const slug = generateSlug(name);

    if (!slug) {
        throw new ApiError(400, "Category name cannon produce a valid slug");
    }

    try {
        return await categoryRepo.createCategory({
            name,
            slug,
            description: input.description.trim(),
        });
    } catch (error) {
        if (isDuplicateKeyError(error)) {
            throw new ApiError(409, "A category with this slug already exists");
        }

        throw error;
    }
};

const getAllCategories = async () => {
    return categoryRepo.findAllCategories();
};

const getCategoryById = async (id: string | Types.ObjectId) => {
    const category = await categoryRepo.findCategoryById(id);

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    return category;
};

const getCategoryBySlug = async (slug: string) => {
    const category = await categoryRepo.findCategoryBySlug(slug);

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    return category;
};

const updateCategory = async (
    id: string | Types.ObjectId,
    input: UpdateCategoryBody,
) => {
    const updates: {
        name?: string;
        slug?: string;
        description?: string;
    } = {};

    if (input.name !== undefined) {
        const name = input.name.trim();
        const slug = generateSlug(name);

        if (!slug) {
            throw new ApiError(
                400,
                "Category name cannot produce a valid slug",
            );
        }

        updates.name = name;
        updates.slug = slug;
    }

    if (input.description !== undefined) {
        updates.description = input.description.trim();
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "Provide at least one field to update");
    }

    try {
        const category = await categoryRepo.updateCategoryById(id, updates);

        if (!category) {
            throw new ApiError(404, "Category not found");
        }

        return category;
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }

        if (isDuplicateKeyError(error)) {
            throw new ApiError(409, "A category with this slug already exists");
        }

        throw error;
    }
};

const deleteCategory = async (id: string | Types.ObjectId) => {
    const category = await categoryRepo.findCategoryById(id);

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    const hasArticles = await articleRepo.existsByCategoryId(id);

    if (hasArticles) {
        throw new ApiError(
            409,
            "Cannot delete a category that contains articles",
        );
    }

    await categoryRepo.deleteCategoryById(id);

    return {
        message: "Category deleted successfully",
    };
};

export const categoryService = {
    createCategory,
    getAllCategories,
    getCategoryById,
    getCategoryBySlug,
    updateCategory, 
    deleteCategory,
};
