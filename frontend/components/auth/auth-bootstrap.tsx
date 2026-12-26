
"use client";

import { useGetCurrentUserQuery } from "@/lib/api/userAPI";

export function AuthBootstrap() {
    useGetCurrentUserQuery();

    return null;
}
