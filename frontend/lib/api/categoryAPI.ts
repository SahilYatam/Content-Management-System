import { api } from "./api";
import type { ApiResponse } from "./api.types";

export type ApiCategory = {
    _id: string;
    name: string;
    slug: string;
    description: string;
    createdAt: string;
    updatedAt: string;
}

// GET /categories
export type GetCategoriesResponse = ApiResponse<{
    categories: ApiCategory[];
}>

// GET /categories/:id
// GET /categories/slug/:slug
// POST /categories
// PATCH /categories/:id
export type GetCategoryResponse = ApiResponse<{
    category: ApiCategory;
}>

// DELETE /categories/:id
export type DeleteCategoryResponse = ApiResponse<
    Record<string, never>
>;

// ============================================
// REQUEST TYPES
// ============================================

// POST /categories
export type CreateCategoryRequest = {
    name: string;
    description: string;
};

// PATCH /categories/:id
export type UpdateCategoryRequest = {
    id: string;
    name?: string;
    description?: string;
};

// ============================================
// API ENDPOINTS
// ============================================

export const categoryAPI = api.injectEndpoints({
    endpoints: (builder) => ({

        // GET /categories
        getAllCategories: builder.query<
            GetCategoriesResponse,
            void
        >({
            query: () => "/categories",

            providesTags: (result) => [
                {type: "Category", id: "LIST"},

                ...(result?.data.categories ?? []).map(({_id}) => ({
                    type: "Category" as const,
                    id: _id,
                }))
            ],
        }),

        // GET /categories/:id
        getCategoryById: builder.query<
            GetCategoryResponse,
            string
        >({
            query: (id) => `/categories/${id}`,

            providesTags: (result, error, id) => [
                {
                    type: "Category",
                    id: result?.data.category._id ?? id,
                }
            ]
        }),

        // GET /categories/slug/:slug
        getCategoryBySlug: builder.query<
            GetCategoryResponse,
            string
        >({
            query: (slug) => `/categories/slug/${encodeURIComponent(slug)}`,

            providesTags: (result) => 
                result 
                    ? [
                        {
                            type: "Category",
                            id: result.data.category._id,
                        },
                    ]
                    : [],
        }),

        // POST /categories
        createCategory: builder.mutation<
            GetCategoryResponse,
            CreateCategoryRequest
        >({
            query: (body) => ({
                url: "/categories",
                method: "POST",
                body,
            }),

            invalidatesTags: (result) => 
                result
                    ? [{ type: "Category", id: "LIST" }]
                    : [],

        }),

        
        // PATCH /categories/:id
        updateCategory: builder.mutation<
            GetCategoryResponse,
            UpdateCategoryRequest
        >({
            query: ({ id, ...body }) => ({
                url: `/categories/${id}`,
                method: "PATCH",
                body,
            }),

            invalidatesTags: (result, error, { id }) =>
                result
                    ? [
                        { type: "Category", id },
                        { type: "Category", id: "LIST" },
                    ]
                    : [],
        }),

        // DELETE /categories/:id
        deleteCategory: builder.mutation<
            DeleteCategoryResponse,
            string
        >({
            query: (id) => ({
                url: `/categories/${id}`,
                method: "DELETE",
            }),

            invalidatesTags: (result, error, id) => 
                result
                    ? [
                        { type: "Category", id },
                        { type: "Category", id: "LIST" },
                    ]
                    : [],
        }),

    }),

    overrideExisting: false,
})

export const {
    useGetAllCategoriesQuery,
    useGetCategoryByIdQuery,
    useGetCategoryBySlugQuery,
    useCreateCategoryMutation,
    useUpdateCategoryMutation,
    useDeleteCategoryMutation,
} = categoryAPI;
