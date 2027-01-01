
"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/hooks/use-auth";
import type { UserRole } from "@/lib/api/userAPI";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export type DashboardRole = "Member" | "Editor" | "Admin";

interface DashboardLayoutProps {
    role: DashboardRole;
    title: string;
    eyebrow?: string;
    children: ReactNode;
}

const roleMap: Record<DashboardRole, UserRole> = {
    Member: "member",
    Editor: "editor",
    Admin: "admin",
};

const dashboardRoutes: Record<UserRole, string> = {
    member: "/dashboard/member",
    editor: "/dashboard/editor",
    admin: "/dashboard/admin",
};

export function DashboardLayout({
    role,
    title,
    eyebrow,
    children,
}: DashboardLayoutProps) {
    const router = useRouter();

    const {
        user,
        status,
        refetch,
        isFetching,
    } = useAuth();

    const requiredRole = roleMap[role];

    useEffect(() => {
        if (status === "guest") {
            router.replace("/login");
            return;
        }

        if (
            status === "authenticated" &&
            user &&
            user.role !== requiredRole
        ) {
            router.replace(dashboardRoutes[user.role]);
        }
    }, [status, user?.role, requiredRole, router]);

    if (status === "error") {
        return (
            <main className="grid min-h-svh place-items-center p-6">
                <section className="w-full max-w-md space-y-4 text-center">
                    <h1 className="font-serif text-3xl">
                        Unable to verify your session
                    </h1>

                    <p className="text-sm leading-6 text-muted-foreground">
                        We couldn&apos;t connect to Folio&apos;s authentication
                        service. Check your connection and try again.
                    </p>

                    <Button
                        onClick={() => {
                            void refetch();
                        }}
                        disabled={isFetching}
                    >
                        {isFetching ? "Checking..." : "Try again"}
                    </Button>
                </section>
            </main>
        );
    }

    if (
        status !== "authenticated" ||
        !user ||
        user.role !== requiredRole
    ) {
        return (
            <main
                className="grid min-h-svh place-items-center p-6"
                aria-live="polite"
            >
                <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                        {status === "loading"
                            ? "Checking your session..."
                            : status === "guest"
                                ? "Redirecting to login..."
                                : "Redirecting to your workspace..."}
                    </p>
                </div>
            </main>
        );
    }

    return (
        <DashboardShell
            role={role}
            user={user}
            title={title}
            eyebrow={eyebrow}
        >
            {children}
        </DashboardShell>
    );
}
