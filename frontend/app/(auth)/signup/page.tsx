import { AuthPage } from "@/components/auth/auth-page";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = {
    title: "Sign up — Folio",
    description: "Create your Folio reading account.",
};

export default function SignupPage() {
    return (
        <AuthPage
            eyebrow="JOIN FOLIO"
            title="Make room for ideas."
            prompt="Already have an account?"
            promptLink="/login"
            promptText="Log in"
        >
            <AuthForm mode="signup" />
        </AuthPage>
    );
}