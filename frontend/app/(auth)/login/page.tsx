import { AuthPage } from "@/components/auth/auth-page";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = {
    title: "Log in — Folio",
    description: "Log in to your Folio reading space.",
};

export default function LoginPage() {
    return (
        <AuthPage
            eyebrow="YOUR READING SPACE"
            title="Welcome back."
            prompt="Don't have an account?"
            promptLink="/signup"
            promptText="Sign up"
        >
            <AuthForm mode="login" />
        </AuthPage>
    );
}