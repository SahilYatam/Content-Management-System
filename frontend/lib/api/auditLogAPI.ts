import { api } from "./api";
import type { ApiResponse } from "./api.types";

export type AuditAction =
    | "user_created"
    | "user_suspended"
    | "role_requested"
    | "role_approved"
    | "role_rejected"
    | "role_revoked"
    | "article_created"
    | "article_updated"
    | "article_submitted"
    | "article_changes_requested"
    | "article_approved"
    | "article_rejected"
    | "article_published"
    | "article_deleted";

export type AuditEntityType = "user" | "role_request" | "article";

export type ApiAuditLog = {
    _id: string;
    actorUserId: string;

    action: AuditAction;
    entityType: AuditEntityType;
    entityId: string;

    metadata: Record<string, unknown> | null;

    createdAt: string;
};

export type GetAuditLogsResponse = ApiResponse<{
    auditLogs: ApiAuditLog[];

    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}>;

export type GetAuditLogByIdResponse = ApiResponse<{
    auditLog: ApiAuditLog;
}>;

export type GetAuditLogsParams = {
    page: number;
    limit: number;

    actorUserId?: string;
    action?: AuditAction;
    entityType?: AuditEntityType;
    entityId?: string;

    from?: string;
    to?: string;
};

// ============================================
// API ENDPOINTS
// ============================================

export const auditLogAPI = api.injectEndpoints({
    endpoints: (builder) => ({
        // GET /audit-logs
        getAuditLogs: builder.query<GetAuditLogsResponse, GetAuditLogsParams>({
            query: ({
                page,
                limit,
                actorUserId,
                action,
                entityType,
                entityId,
                from,
                to,
            }) => {
                const params = new URLSearchParams();

                params.set("page", String(page));
                params.set("limit", String(limit));

                if (actorUserId) {
                    params.set("actorUserId", actorUserId);
                }

                if (action) {
                    params.set("action", action);
                }

                if (entityType) {
                    params.set("entityType", entityType);
                }

                if (entityId) {
                    params.set("entityId", entityId);
                }

                if (from) {
                    params.set("from", from);
                }

                if (to) {
                    params.set("to", to);
                }

                return `/audit-logs?${params.toString()}`;
            },

            providesTags: (result) => [
                { type: "AuditLog", id: "LIST" },

                ...(result?.data.auditLogs ?? []).map(({ _id }) => ({
                    type: "AuditLog" as const,
                    id: _id,
                })),
            ],
        }),

        // GET /audit-logs/:id
        getAuditLogById: builder.query<GetAuditLogByIdResponse, string>({
            query: (id) => `/autit-logs/${id}`,

            providesTags: (result, error, id) => [{ type: "AuditLog", id }],
        }),
    }),

    overrideExisting: false,
});

export const { useGetAuditLogsQuery, useGetAuditLogByIdQuery } = auditLogAPI;
