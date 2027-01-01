
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ChevronDown,
    ChevronRight,
    Menu,
    PanelLeftClose,
    Search,
} from "lucide-react";
import { toast } from "sonner";

import {
    Button,
    buttonVariants,
} from "@/components/ui/button";

import {
    DropdownMenu,
    DropdownMenuGroup,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { DashboardRole } from "@/components/dashboard/dashboard-layout";
import { useLogoutMutation } from "@/lib/api/userAPI";
import { getApiErrorMessage } from "@/lib/utils/api-error";

interface WorkspacePerson {
    name: string;
    initials: string;
}

interface DashboardTopbarProps {
    role: DashboardRole;
    title: string;
    person: WorkspacePerson;
    onOpenTabletSidebar: () => void;
    onOpenMobileSidebar: () => void;
}

const dashboardRoutes: Record<DashboardRole, string> = {
    Member: "/dashboard/member",
    Editor: "/dashboard/editor",
    Admin: "/dashboard/admin",
};

export function DashboardTopbar({
    role,
    title,
    person,
    onOpenTabletSidebar,
    onOpenMobileSidebar,
}: DashboardTopbarProps) {
    const router = useRouter();

    const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

    async function handleLogout() {
        try {
            await logout().unwrap();

            toast.success("You have been logged out.");

            router.replace("/");
        } catch (apiError: unknown) {
            toast.error(getApiErrorMessage(apiError));
        }
    }

    return (
        <header className="app-topbar">
            <div className="app-topbar-left">
                <Button
                    variant="ghost"
                    size="icon"
                    className="tablet-menu-trigger"
                    aria-label="Open sidebar"
                    onClick={onOpenTabletSidebar}
                >
                    <PanelLeftClose />
                </Button>

                <Button
                    variant="ghost"
                    size="icon"
                    className="mobile-menu-trigger"
                    aria-label="Open navigation"
                    onClick={onOpenMobileSidebar}
                >
                    <Menu />
                </Button>

                <div className="breadcrumb">
                    <span>Workspace</span>
                    <ChevronRight size={14} />
                    <strong>{title}</strong>
                </div>
            </div>

            <div className="app-topbar-actions">
                <Link
                    href="/articles"
                    aria-label="Browse articles"
                    title="Browse articles"
                    className={buttonVariants({
                        variant: "ghost",
                        size: "icon",
                        className: "search-shortcut",
                    })}
                >
                    <Search />
                </Link>

                <span className="topbar-divider" />

                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button
                                variant="ghost"
                                className="profile-trigger"
                            />
                        }
                    >
                        <span className="topbar-avatar">
                            {person.initials}
                        </span>

                        <span className="profile-name">
                            {person.name.split(" ")[0]}
                        </span>

                        <ChevronDown size={14} />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>
                                <span className="text-xs text-muted-foreground">
                                    Signed in as {role}
                                </span>
                            </DropdownMenuLabel>

                            <DropdownMenuItem
                                render={
                                    <Link href={dashboardRoutes[role]} />
                                }
                            >
                                Your dashboard
                            </DropdownMenuItem>
                        </DropdownMenuGroup>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem render={<Link href="/" />}>
                            View publication
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                        >
                            {isLoggingOut ? "Logging out..." : "Log out"}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
