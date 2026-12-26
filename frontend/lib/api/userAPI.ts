import { api } from "./api";
import type { ApiResponse } from "./api.types";

export type UserRole = "member" | "editor" | "admin";
export type UserStatus = "active" | "suspended";

export type ApiUser = {
    _id: string;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    status: UserStatus;
};

// GET /users
export type GetCurrentUserResponse = ApiResponse<{
    user: ApiUser;
}>;

// GET /users/all
export type GetAllUsersResponse = ApiResponse<{
    users: ApiUser[];
}>;

// POST /users/login
// POST /users/signup
export type AuthResponse = ApiResponse<{
    user: ApiUser;
}>;

// POST /users/logout
export type LogoutResponse = ApiResponse<Record<string, never>>;
// export type LogoutResponse = ApiResponse<{}>;

// Login request
export type LoginRequest = {
    email: string;
    password: string;
};

// Signup request
export type SignUpRequest = {
    name: string;
    username: string;
    email: string;
    password: string;
};

export const userAPI = api.injectEndpoints({
    endpoints: (builder) => ({
        // GET /users
        getCurrentUser: builder.query<GetCurrentUserResponse, void>({
            query: () => "/users",

            providesTags: [{ type: "User", id: "CURRENT" }],
        }),

        // GET /users/all
        getAllUsers: builder.query<GetAllUsersResponse, void>({
            query: () => "/users/all",

            providesTags: (result) => [
                { type: "User", id: "LIST" },

                ...(result?.data.users ?? []).map(({ _id }) => ({
                    type: "User" as const,
                    id: _id,
                })),
            ],
        }),

        // POST /users/signup
        signUp: builder.mutation<AuthResponse, SignUpRequest>({
            query: (body) => ({
                url: "/users/signup",
                method: "POST",
                body,
            }),

            invalidatesTags: [
                { type: "User", id: "CURRENT" },
                { type: "User", id: "LIST" },
            ],
        }),

        // POST /users/login
        login: builder.mutation<AuthResponse, LoginRequest>({
            query: (body) => ({
                url: "/users/login",
                method: "POST",
                body,
            }),

            invalidatesTags: [{ type: "User", id: "CURRENT" }],
        }),

        // POST /users/logout
        logout: builder.mutation<LogoutResponse, void>({
            query: () => ({
                url: "/users/logout",
                method: "POST",
            }),

            // Clear cached user-specific data after successful logout
            async onQueryStarted(_, { dispatch, queryFulfilled }) {
                try {
                    await queryFulfilled;
                    dispatch(api.util.resetApiState());
                } catch {
                    // existing cache if logout fails.
                }
            },
        }),
    }),
});

export const {
    useGetCurrentUserQuery,
    useGetAllUsersQuery,
    useSignUpMutation,
    useLoginMutation,
    useLogoutMutation,
} = userAPI;
