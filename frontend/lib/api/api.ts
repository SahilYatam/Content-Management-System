import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_URL =
    process.env.NODE_ENV === "development"
        ? process.env.NEXT_PUBLIC_API_URL || "http://localhost:8015"
        : "";

export const api = createApi({
    reducerPath: "api",

    baseQuery: fetchBaseQuery({
        baseUrl: API_URL,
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
