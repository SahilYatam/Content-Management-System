import { api } from "./api";
import type { ApiResponse } from "./api.types";

// ============================================
// TYPES
// ============================================

export type RequestableRole = "editor" | "admin";

export type RoleRequestStatus = "pending" | "approved" | "rejected";

export type ApiRoleRequest = {
    _id: string;

    userId: string;

    requestableRole: RequestableRole;
    reason: string;

    status: RoleRequestStatus;

    reviewedAt: string | null;
    reviewedBy: string | null;
    reviewReason: string | null;

    createdAt: string;
    updatedAt: string;
};

export type ApiRequester = {
    _id: string;
    name: string;
    username: string;
    email: string;
};

export type ApiPendingRoleRequest = Omit<ApiRoleRequest, "userId"> & {
    userId: ApiRequester | null;
};

// ============================================
// RESPONSE TYPES
// ============================================

export type CreateRoleRequestResponse = ApiResponse<{
    request: ApiRoleRequest;
}>;

export type GetMyRoleRequestsResponse = ApiResponse<{
    requests: ApiRoleRequest[];
}>;

export type GetPendingRoleRequestsResponse = ApiResponse<{
    requests: ApiPendingRoleRequest[];
    total: number;
    page: number;
    limit: number;
}>;

export type ReviewRoleRequestResponse = ApiResponse<{
    request: ApiRoleRequest;
}>;

// ============================================
// REQUEST TYPES
// ============================================

export type CreateRoleRequestRequest = {
    requestedRole: RequestableRole;
    reason: string;
};

export type GetPendingRequestsParams = {
    page: number;
    limit: number;
};

export type ReviewRoleRequestRequest = {
    id: string;
    status: Exclude<RoleRequestStatus, "pending">;
    reviewReason?: string | null;
};

// ============================================
// API ENDPOINTS
// ============================================

export const roleRequestAPI = api.injectEndpoints({
    endpoints: (builder) => ({
        // POST /role-request
        createRoleRequest: builder.mutation<
            CreateRoleRequestResponse,
            CreateRoleRequestRequest
        >({
            query: (body) => ({
                url: "/role-requests",
                method: "POST",
                body,
            }),

            invalidatesTags: [
                { type: "RoleRequest", id: "MY_LIST" },
                { type: "RoleRequest", id: "PENDING_LIST" },
                { type: "AuditLog", id: "LIST" },
            ],
        }),

        // GET /role-requests/me
        getMyRoleRequests: builder.query<GetMyRoleRequestsResponse, void>({
            query: () => "/role-requests/me",

            providesTags: (result) => [
                { type: "RoleRequest", id: "MY_LIST" },

                ...(result?.data.requests ?? []).map(({ _id }) => ({
                    type: "RoleRequest" as const,
                    id: _id,
                })),
            ],
        }),

        // GET /role-requests?page=1&limit=10
        getPendingRoleRequests: builder.query<
            GetPendingRoleRequestsResponse,
            GetPendingRequestsParams
        >({
            query: ({ page, limit }) => ({
                url: "/role-requests",
                params: {
                    page,
                    limit,
                },
            }),

            providesTags: (result) => [
                { type: "RoleRequest", id: "PENDING_LIST" },

                ...(result?.data.requests ?? []).map(({ _id }) => ({
                    type: "RoleRequest" as const,
                    id: _id,
                })),
            ],
        }),

        // PATCH /role-requests/:id/review
        reviewRoleRequest: builder.mutation<
            ReviewRoleRequestResponse,
            ReviewRoleRequestRequest
        >({
            query: ({ id, ...body }) => ({
                url: `/role-requests/${id}/review`,
                method: "PATCH",
                body,
            }),

            invalidatesTags: (result, error, { id, status }) => {
                if (!result) {
                    return [];
                }

                return [
                    {
                        type: "RoleRequest" as const,
                        id,
                    },
                    {
                        type: "RoleRequest" as const,
                        id: "PENDING_LIST",
                    },
                    {
                        type: "AuditLog" as const,
                        id: "LIST",
                    },

                    // Approval changes the requester's role.
                    ...(status === "approved"
                        ? [
                              {
                                  type: "User" as const,
                                  id: result.data.request.userId,
                              },
                              {
                                  type: "User" as const,
                                  id: "LIST",
                              },
                          ]
                        : []),
                ];
            },
        }),
    }),
    overrideExisting: false,
});

export const {
    useCreateRoleRequestMutation,
    useGetMyRoleRequestsQuery,
    useGetPendingRoleRequestsQuery,
    useReviewRoleRequestMutation,
} = roleRequestAPI;
