
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Menu } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { PublicBrand } from "./public-brand";

import { useAuth } from "@/lib/hooks/use-auth";
import { useLogoutMutation } from "@/lib/api/userAPI";
import { getApiErrorMessage } from "@/lib/utils/api-error";

export function PublicHeader() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const pathname = usePathname();
    const router = useRouter();

    const { user, status, isAuthenticated } = useAuth();

    const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

    const isArticlesActive = pathname.startsWith("/articles");

    const dashboardHref =
        user?.role === "admin"
            ? "/dashboard/admin"
            : user?.role === "editor"
                ? "/dashboard/editor"
                : "/dashboard/member";

    const closeMobileMenu = () => setMobileMenuOpen(false);

    async function handleLogout() {
        closeMobileMenu();

        try {
            await logout().unwrap();

            toast.success("You have been logged out.");

            router.replace("/");
        } catch (error: unknown) {
            toast.error(getApiErrorMessage(error));
        }
    }

    return (
        <header className="public-header">
            <div className="public-header-inner">
                <PublicBrand />

                <nav
                    className="public-links"
                    aria-label="Primary navigation"
                >
                    <Link
                        href="/articles"
                        className={
                            isArticlesActive ? "nav-active" : undefined
                        }
                        aria-current={
                            isArticlesActive ? "page" : undefined
                        }
                    >
                        Articles
                    </Link>

                    {isAuthenticated && (
                        <Link href={dashboardHref}>
                            My space
                        </Link>
                    )}
                </nav>

                <div className="public-actions flex items-center gap-3">
                    {/* Desktop authentication actions */}
                    <div className="hidden min-[701px]:flex items-center gap-3">
                        {status === "loading" ? (
                            <div
                                className="h-8 w-24 animate-pulse rounded bg-muted"
                                aria-label="Checking authentication"
                            />
                        ) : isAuthenticated && user ? (
                            <>
                                <span className="max-w-36 truncate text-xs font-semibold text-foreground">
                                    {user.name}
                                </span>

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-9 px-3 text-xs"
                                    onClick={handleLogout}
                                    disabled={isLoggingOut}
                                >
                                    {isLoggingOut
                                        ? "Logging out..."
                                        : "Log out"}
                                </Button>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
                                >
                                    Log in
                                </Link>

                                <Link
                                    href="/signup"
                                    className="inline-flex h-9 items-center gap-2 rounded-md bg-[var(--brand-green)] px-4 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                                >
                                    Join Folio
                                    <ArrowUpRight className="size-3.5" />
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="public-mobile-menu"
                        aria-label={
                            mobileMenuOpen ? "Close menu" : "Open menu"
                        }
                        aria-expanded={mobileMenuOpen}
                        aria-controls="public-mobile-navigation"
                        onClick={() =>
                            setMobileMenuOpen((open) => !open)
                        }
                    >
                        <Menu />
                    </Button>
                </div>
            </div>

            {/* Mobile navigation */}
            {mobileMenuOpen && (
                <nav
                    id="public-mobile-navigation"
                    className="public-mobile-links"
                    aria-label="Mobile navigation"
                >
                    <Link
                        href="/articles"
                        onClick={closeMobileMenu}
                    >
                        Articles
                    </Link>

                    {status !== "loading" && (
                        <>
                            {isAuthenticated ? (
                                <>
                                    <Link
                                        href={dashboardHref}
                                        onClick={closeMobileMenu}
                                    >
                                        My space
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        disabled={isLoggingOut}
                                        className="py-3 text-left text-sm font-semibold text-muted-foreground hover:text-foreground disabled:opacity-50"
                                    >
                                        {isLoggingOut
                                            ? "Logging out..."
                                            : "Log out"}
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        onClick={closeMobileMenu}
                                    >
                                        Log in
                                    </Link>

                                    <Link
                                        href="/signup"
                                        onClick={closeMobileMenu}
                                    >
                                        Create account
                                    </Link>
                                </>
                            )}
                        </>
                    )}
                </nav>
            )}
        </header>
    );
}
