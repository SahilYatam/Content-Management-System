import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { useGetCurrentUserQuery } from "@/lib/api/userAPI";


export type AuthStatus =
    | "loading"
    | "authenticated"
    | "guest"
    | "error";


function isUnauthorizedError(
    error: unknown,
): error is FetchBaseQueryError {
    return (
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        error.status === 401
    );
}


export function useAuth() {
    const {
        data,
        error,
        isLoading,
        isFetching,
        refetch
    } = useGetCurrentUserQuery();

    const isUnauthorized = isUnauthorizedError(error);

    // A 401 means the visitor is a guest
    const user = isUnauthorized 
        ? null
        : data?.data.user ?? null;

    const status: AuthStatus = isLoading
        ? "loading"
        : isUnauthorized
            ? "guest"
            : user
                ? "authenticated"
                : error
                    ? "error"
                    : "guest";

    
    return {
        user,
        status,

        isLoading,
        isFetching,

        isAuthenticated: status === "authenticated",
        isGuest: status === "guest",

        error: isUnauthorized ? undefined : error,
        refetch,
    }

}



