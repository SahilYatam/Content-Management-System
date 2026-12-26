
import type { ReactNode } from "react";
import Link from "next/link";

import {
    PublicFooter,
    PublicHeader,
} from "@/components/public-components/public-layout";

type AuthPageProps = {
    eyebrow: string;
    title: string;
    children: ReactNode;
    prompt: string;
    promptLink: "/login" | "/signup";
    promptText: string;
};

export function AuthPage({
    eyebrow,
    title,
    children,
    prompt,
    promptLink,
    promptText,
}: AuthPageProps) {
    return (
        <div className="flex min-h-svh flex-col bg-background text-foreground">
            <PublicHeader />

            <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
                <section className="w-full max-w-[440px]">
                    <div className="text-center">
                        <div className="eyebrow accent-eyebrow">
                            {eyebrow}
                        </div>

                        <h1 className="mt-4 font-serif text-[clamp(2.75rem,6vw,3.75rem)] font-normal leading-[1.05] tracking-[-0.035em] text-foreground">
                            {title}
                        </h1>
                    </div>

                    {children}

                    <p className="mt-8 text-center text-sm leading-6 text-muted-foreground">
                        {prompt}{" "}
                        <Link
                            href={promptLink}
                            className="font-semibold text-[var(--brand-green)] underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-green)]"
                        >
                            {promptText}
                        </Link>
                    </p>
                </section>
            </main>

            <PublicFooter />
        </div>
    );
}
