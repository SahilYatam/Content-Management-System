import { z } from "zod";

export const createArticleSchema = z
    .object({
        categoryId: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid category ID"),

        title: z
            .string()
            .trim()
            .min(3, "Article title must be at least 3 characters")
            .max(200, "Article title cannot exceed 200 characters"),

        slug: z
            .string()
            .trim()
            .min(3, "Article slug must be at least 3 characters")
            .max(200, "Article slug cannot exceed 200 characters")
            .regex(
                /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                "Slug must contain lowercase letters, numbers, and single hyphens between words",
            ),
        
        url: z
            .string()
            .trim()
            .min(10, "URL link is required"),

        description: z
            .string()
            .trim()
            .min(1, "Description is required")
            .max(1000, "Description cannot exceed 1000 characters"),

        content: z
            .string()
            .trim()
            .min(1, "Article content is required"),

        coverImage: z
            .string()
            .trim()
            .url("Cover image must be a valid URL")
            .max(2048, "Cover image URL cannot exceed 2048 characters")
            .optional(),
    })
    .strict();

export const updateArticleSchema = createArticleSchema
    .omit({ categoryId: true })
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "Provide at least one field to update",
    );

export type CreateArticleBody = z.infer<
    typeof createArticleSchema
>;

export type UpdateArticleBody = z.infer<
    typeof updateArticleSchema
>;
