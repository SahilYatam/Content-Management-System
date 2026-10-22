import { Types } from "mongoose";
import { Category, ICategory, CategoryDocument } from "./category.model.js";

export type CategoryLean = ICategory & {
    _id: Types.ObjectId;
};

export interface CategoryInput {
    name: string;
    slug: string;
    description: string;
}

export interface UpdateCategoryInput {
    name?: string;
    slug?: string;
    description?: string;
}

const createCategory = async (
    input: CategoryInput,
): Promise<CategoryDocument> => {
    return Category.create(input);
};

const findCategoryById = async (
    id: Types.ObjectId | string,
): Promise<CategoryLean | null> => {
    return Category.findById(id).lean<CategoryLean>().exec();
};

const findCategoryBySlug = async (
    slug: string,
): Promise<CategoryLean | null> => {
    return Category.findOne({ slug }).lean<CategoryLean>().exec();
};

const findAllCategories = async (): Promise<CategoryLean[]> => {
    return Category.find({}).lean<CategoryLean[]>().exec();
};

const updateCategoryById = async (
    id: Types.ObjectId | string,
    input: UpdateCategoryInput,
): Promise<CategoryDocument | null> => {
    return Category.findByIdAndUpdate(
        id,
        { $set: input },
        { new: true, runValidators: true },
    ).exec();
};

const deleteCategoryById = async (
    id: Types.ObjectId | string,
): Promise<CategoryDocument | null> => {
    return Category.findByIdAndDelete(id).exec();
};

export const categoryRepo = {
    createCategory,
    findCategoryById,
    findCategoryBySlug,
    findAllCategories,
    updateCategoryById,
    deleteCategoryById,
};
