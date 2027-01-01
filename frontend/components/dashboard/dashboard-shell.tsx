
"use client";

import { useState, type ReactNode } from "react";

import type { ApiUser } from "@/lib/api/userAPI";
import type { DashboardRole } from "@/components/dashboard/dashboard-layout";

import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";

interface DashboardShellProps {
    role: DashboardRole;
    user: ApiUser;
    title: string;
    eyebrow?: string;
    children: ReactNode;
}

interface WorkspacePerson {
    name: string;
    initials: string;
}

export function DashboardShell({
    role,
    user,
    title,
    eyebrow,
    children,
}: DashboardShellProps) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [tabletOpen, setTabletOpen] = useState(false);

    const name = user.name.trim() || user.username;
    const nameParts = name.split(/\s+/).filter(Boolean);

    const initials =
        nameParts
            .slice(0, 2)
            .map((part) => part.charAt(0))
            .join("")
            .toUpperCase() || user.username.slice(0, 2).toUpperCase();

    const person: WorkspacePerson = {
        name,
        initials,
    };

    const closeMobileSidebar = () => setMobileOpen(false);
    const closeTabletSidebar = () => setTabletOpen(false);

    return (
        <div className="app-layout">
            <DashboardSidebar role={role} person={person} />

            {tabletOpen && (
                <>
                    <div
                        className="sidebar-scrim tablet-scrim"
                        onClick={closeTabletSidebar}
                    />

                    <DashboardSidebar
                        role={role}
                        person={person}
                        variant="tablet"
                        onNavigate={closeTabletSidebar}
                    />
                </>
            )}

            {mobileOpen && (
                <>
                    <div
                        className="sidebar-scrim"
                        onClick={closeMobileSidebar}
                    />

                    <DashboardSidebar
                        role={role}
                        person={person}
                        variant="mobile"
                        onNavigate={closeMobileSidebar}
                        onClose={closeMobileSidebar}
                    />
                </>
            )}

            <div className="app-main">
                <DashboardTopbar
                    role={role}
                    title={title}
                    person={person}
                    onOpenTabletSidebar={() => setTabletOpen(true)}
                    onOpenMobileSidebar={() => setMobileOpen(true)}
                />

                <main className="app-content">
                    <div className="dashboard-container">
                        <div className="page-heading">
                            <div>
                                <div className="eyebrow">
                                    {eyebrow ??
                                        `${role.toUpperCase()} WORKSPACE`}
                                </div>

                                <h1>{title}</h1>
                            </div>

                            <span className="page-date">
                                {role} workspace
                            </span>
                        </div>

                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
