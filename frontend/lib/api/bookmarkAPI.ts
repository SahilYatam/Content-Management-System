import { api } from "./api";
import type { ApiResponse } from "./api.types";

export type ApiBookmark = {
    _id: string;
    userId: string;
    articleId: string;
    createdAt: string;
    updatedAt: string;
}

// GET /bookmarks
export type GetBookmarksResponse = ApiResponse<{
    bookmarks: ApiBookmark[];
}>;

// GET /bookmarks/:id
// POST /bookmarks
export type GetBookmarkResponse = ApiResponse<{
    bookmark: ApiBookmark;
}>

// DELETE /bookmarks/:id
export type DeleteBookmarkResponse = ApiResponse<
    Record<string, never>
>;

// ============================================
// REQUEST TYPES
// ============================================

// POST /bookmarks
export type CreateBookmarkRequest = {
    articleId: string;
};

// ============================================
// API ENDPOINTS
// ============================================

export const bookmarkAPI = api.injectEndpoints({
    endpoints: (builder) => ({
        // POST /bookmarks
        createBookmark: builder.mutation<
            GetBookmarkResponse,
            CreateBookmarkRequest
        >({
            query: (body) => ({
                url: "/bookmarks",
                method: "POST",
                body,
            }),

            invalidatesTags: (result) => 
                result
                    ? [{type: "Bookmark", id: "LIST"}]
                    : [],
        }),

        // GET /bookmarks
        getBookmarks: builder.query<
            GetBookmarksResponse,
            void
        >({
            query: () => "/bookmarks",

            providesTags: (result) => [
                {type: "Bookmark", id: "LIST"},

                ...(result?.data.bookmarks ?? []).map(({_id}) => ({
                    type: "Bookmark" as const,
                    id: _id,
                }))
            ],
        }),

        // GET /bookmarks/:id
        getBookmarkById: builder.query<
            GetBookmarkResponse,
            string
        >({
            query: (id) => `/bookmarks/${id}`,
            
            providesTags: (result, error, id) => [
                {
                    type: "Bookmark",
                    id: result?.data.bookmark._id ?? id,
                }
            ]
        }),

        // DELETE /bookmarks/:id
        deleteBookmark: builder.mutation<
            DeleteBookmarkResponse,
            string
        >({
            query: (id) => ({
                url: `/bookmarks/${id}`,
                method: "DELETE",
            }),

            invalidatesTags: (result, error, id) => 
                result
                    ? [
                        {type: "Bookmark", id},
                        {type: "Bookmark", id: "LIST"},
                    ]
                    : [],
        }),
    }),

    overrideExisting: false,
})

export const {
    useCreateBookmarkMutation,
    useGetBookmarksQuery,
    useGetBookmarkByIdQuery,
    useDeleteBookmarkMutation,
} = bookmarkAPI;

