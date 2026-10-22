import { z } from "zod";

export const createCategorySchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Category name must be at least 2 characters")
        .max(100, "Category name cannot exceed 100 characters"),

    description: z
        .string()
        .trim()
        .min(1, "Description is required")
        .max(1000, "Description cannot exceed 1000 characters"),
}).strict();

export const updateCategorySchema = createCategorySchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "Provide at least one field to update",
    );

export type CreateCategoryBody =
    z.infer<typeof createCategorySchema>;

export type UpdateCategoryBody =
    z.infer<typeof updateCategorySchema>;