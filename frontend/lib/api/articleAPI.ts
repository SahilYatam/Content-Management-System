import { api } from "./api";
import type { ApiResponse } from "./api.types";

export type ArticleStatus =
    | "draft"
    | "pending_review"
    | "changes_requested"
    | "approved"
    | "published"
    | "rejected";

export type ApiArticle = {
    _id: string;

    userId: string;
    categoryId: string;

    title: string;
    slug: string;
    description: string;
    content: string;

    coverImage?: string;

    status: ArticleStatus;

    publishedAt: string | null;

    createdAt: string;
    updatedAt: string;

    __v?: number;
};

// GET /articles/author
// GET /articles/status
export type GetArticlesResponse = ApiResponse<{
    articles: ApiArticle[];
}>;

// GET /articles/:id
// GET /articles/slug?slug=...
// POST /articles
// PATCH /articles/:id
export type GetArticleResponse = ApiResponse<{
    article: ApiArticle;
}>;

// DELETE /articles/:id
export type DeleteArticleResponse = ApiResponse<Record<string, never>>;

export type CreateArticleRequest = {
    categoryId: string;
    title: string;
    description: string;
    content: string;
    coverImage?: string;
};

export type UpdateArticleRequest = {
    id: string;

    title?: string;
    description?: string;
    content?: string;
    coverImage?: string;
};

export type PublicArticleAuthor = {
    _id: string;
    name: string;
    username: string;
};

export type PublicArticleCategory = {
    _id: string;
    name: string;
    slug: string;
};

export type PublicApiArticle = Omit<ApiArticle, "userId" | "categoryId"> & {
    userId: PublicArticleAuthor | null;
    categoryId: PublicArticleCategory | null;
};

export type GetPublishedArticlesResponse = ApiResponse<{
    articles: PublicApiArticle[];
}>;

export type GetPublicArticleResponse = ApiResponse<{
    article: PublicApiArticle;
}>;

export const articleAPI = api.injectEndpoints({
    endpoints: (builder) => ({
        // POST /articles
        createArticle: builder.mutation<
            GetArticleResponse,
            CreateArticleRequest
        >({
            query: (body) => ({
                url: "/articles",
                method: "POST",
                body,
            }),

            invalidatesTags: (result) =>
                result
                    ? [
                          { type: "Article", id: "LIST" },
                          { type: "AuditLog", id: "LIST" },
                      ]
                    : [],
        }),

        // GET /articles/author
        getArticlesByAuthor: builder.query<GetArticlesResponse, void>({
            query: () => "/articles/author",

            providesTags: (result) => [
                { type: "Article", id: "LIST" },

                ...(result?.data.articles ?? []).map(({ _id }) => ({
                    type: "Article" as const,
                    id: _id,
                })),
            ],
        }),

        // GET /articles
        getPublishedArticles: builder.query<GetPublishedArticlesResponse, void>(
            {
                query: () => "/articles",

                providesTags: (result) => [
                    { type: "Article", id: "LIST" },

                    ...(result?.data.articles ?? []).map(({ _id }) => ({
                        type: "Article" as const,
                        id: _id,
                    })),
                ],
            },
        ),

        // GET /articles/status?status=draft
        getArticlesByStatus: builder.query<GetArticlesResponse, ArticleStatus>({
            query: (status) => ({
                url: "/articles/status",
                params: { status },
            }),

            providesTags: (result) => [
                { type: "Article", id: "LIST" },

                ...(result?.data.articles ?? []).map(({ _id }) => ({
                    type: "Article" as const,
                    id: _id,
                })),
            ],
        }),

        // GET /articles/slug?slug=example
        getArticleBySlug: builder.query<GetPublicArticleResponse, string>({
            query: (slug) => ({
                url: "/articles/slug",
                params: { slug },
            }),

            providesTags: (result) =>
                result
                    ? [
                          {
                              type: "Article",
                              id: result.data.article._id,
                          },
                      ]
                    : [],
        }),

        // GET /articles/:id
        getArticleById: builder.query<GetArticleResponse, string>({
            query: (id) => `/articles/${id}`,

            providesTags: (result, error, id) => [
                {
                    type: "Article",
                    id: result?.data.article._id ?? id,
                },
            ],
        }),

        // PATCH /articles/:id
        updateArticle: builder.mutation<
            GetArticleResponse,
            UpdateArticleRequest
        >({
            query: ({ id, ...body }) => ({
                url: `/articles/${id}`,
                method: "PATCH",
                body,
            }),

            invalidatesTags: (result, error, { id }) =>
                result
                    ? [
                          { type: "Article", id },
                          { type: "Article", id: "LIST" },
                      ]
                    : [],
        }),

        // DELETE /articles/:id
        deleteArticle: builder.mutation<DeleteArticleResponse, string>({
            query: (id) => ({
                url: `/articles/${id}`,
                method: "DELETE",
            }),

            invalidatesTags: (result, error, id) =>
                result
                    ? [
                          { type: "Article", id },
                          { type: "Article", id: "LIST" },
                      ]
                    : [],
        }),
    }),

    overrideExisting: false,
});

export const {
    useCreateArticleMutation,
    useGetPublishedArticlesQuery,
    useGetArticlesByAuthorQuery,
    useGetArticlesByStatusQuery,
    useGetArticleBySlugQuery,
    useGetArticleByIdQuery,
    useUpdateArticleMutation,
    useDeleteArticleMutation,
} = articleAPI;
