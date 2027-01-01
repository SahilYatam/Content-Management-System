import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL ??
    (process.env.NODE_ENV === "development"
        ? "http://localhost:8011/api"
        : "");

export const api = createApi({
    reducerPath: "api",

    baseQuery: fetchBaseQuery({
        baseUrl: API_URL,
        credentials: "include",
    }),

    tagTypes: [
        "User",
        "Article",
        "Category",
        "Bookmark",
        "RoleRequest",
        "AuditLog",
    ],

    keepUnusedDataFor: 60 * 10,

    refetchOnFocus: false,
    refetchOnReconnect: false,

    endpoints: () => ({}),
});
