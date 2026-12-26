
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    useLoginMutation,
    useSignUpMutation,
} from "@/lib/api/userAPI";

import { getApiErrorMessage } from "@/lib/utils/api-error";

type AuthFormProps = {
    mode: "login" | "signup";
};

const inputClassName =
    "h-12 w-full rounded-md border border-input bg-background px-4 text-sm text-foreground shadow-none transition-colors placeholder:text-muted-foreground focus-visible:border-[var(--brand-green)] focus-visible:ring-2 focus-visible:ring-[var(--brand-green-soft)]";

export function AuthForm({ mode }: AuthFormProps) {
    const router = useRouter();

    const [login, { isLoading: isLoggingIn }] = useLoginMutation();
    const [signUp, { isLoading: isSigningUp }] = useSignUpMutation();

    const isSignup = mode === "signup";
    const isLoading = isSignup ? isSigningUp : isLoggingIn;

    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        try {
            if (isSignup) {
                await signUp({
                    name: name.trim(),
                    username: username.trim(),
                    email: email.trim(),
                    password,
                }).unwrap();

                toast.success("Your account has been created.");
            } else {
                await login({
                    email: email.trim(),
                    password,
                }).unwrap();

                toast.success("Welcome back to Folio.");
            }

            router.push("/dashboard/member");
        } catch (apiError: unknown) {
            setError(getApiErrorMessage(apiError));
        }
    }

    return (
        <form onSubmit={handleSubmit} className="mt-9 grid gap-5 sm:gap-6">
            {isSignup && (
                <div className="grid min-w-0 gap-2">
                    <label
                        htmlFor="auth-name"
                        className="text-sm font-semibold text-foreground"
                    >
                        Full Name
                    </label>

                    <Input
                        id="auth-name"
                        className={inputClassName}
                        value={name}
                        onChange={(event) => {
                            setName(event.target.value);
                            setError("");
                        }}
                        placeholder="Your full name"
                        autoComplete="name"
                        maxLength={100}
                        required
                    />
                </div>
            )}

            {isSignup && (
                <div className="grid min-w-0 gap-2">
                    <label
                        htmlFor="auth-username"
                        className="text-sm font-semibold text-foreground"
                    >
                        Username
                    </label>

                    <Input
                        id="auth-username"
                        className={inputClassName}
                        value={username}
                        onChange={(event) => {
                            setUsername(event.target.value);
                            setError("");
                        }}
                        placeholder="Choose a username"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        pattern="[A-Za-z0-9_]+"
                        maxLength={30}
                        required
                    />

                    <p className="text-xs leading-5 text-muted-foreground">
                        Letters, numbers, and underscores only.
                    </p>
                </div>
            )}

            <div className="grid min-w-0 gap-2">
                <label
                    htmlFor="auth-email"
                    className="text-sm font-semibold text-foreground"
                >
                    Email
                </label>

                <Input
                    id="auth-email"
                    className={inputClassName}
                    type="email"
                    value={email}
                    onChange={(event) => {
                        setEmail(event.target.value);
                        setError("");
                    }}
                    placeholder="you@example.com"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={255}
                    required
                />
            </div>

            <div className="grid min-w-0 gap-2">
                <label
                    htmlFor="auth-password"
                    className="text-sm font-semibold text-foreground"
                >
                    Password
                </label>

                <Input
                    id="auth-password"
                    className={inputClassName}
                    type="password"
                    value={password}
                    onChange={(event) => {
                        setPassword(event.target.value);
                        setError("");
                    }}
                    placeholder="Enter your password"
                    autoComplete={
                        isSignup ? "new-password" : "current-password"
                    }
                    minLength={isSignup ? 8 : undefined}
                    maxLength={isSignup ? 128 : undefined}
                    required
                />

                {isSignup && (
                    <p className="text-xs leading-5 text-muted-foreground">
                        At least 8 characters.
                    </p>
                )}
            </div>

            {error && (
                <p
                    className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-3 text-sm leading-5 text-destructive"
                    role="alert"
                >
                    {error}
                </p>
            )}

            <Button
                type="submit"
                disabled={isLoading}
                className="mt-1 h-12 w-full rounded-md bg-[var(--brand-green)] px-5 text-sm font-semibold text-white shadow-none transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {isLoading
                    ? isSignup
                        ? "Creating account..."
                        : "Logging in..."
                    : isSignup
                        ? "Create Account"
                        : "Log in"}
            </Button>
        </form>
    );
}
