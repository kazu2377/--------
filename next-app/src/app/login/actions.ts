"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { logActivity } from "@/utils/logger";

export async function login(formData: FormData) {
    const supabase = await createClient();

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            console.error("Login failed:", error.message);
            return redirect("/login?error=" + encodeURIComponent(error.message));
        }

        await logActivity("login_success", { email });
    } catch (err: any) {
        if (err.digest?.includes('NEXT_REDIRECT')) throw err;
        console.error("Login action error:", err);
        return redirect("/login?error=Server error during login");
    }

    revalidatePath("/", "layout");
    redirect("/");
}

export async function signup(formData: FormData) {
    const supabase = await createClient();

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const fullName = formData.get("full_name") as string;

    try {
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                },
            },
        });

        if (error) {
            console.error("Signup failed:", error.message);
            return redirect("/login?error=" + encodeURIComponent(error.message));
        }

        // Success - redirect to login with message
        // revalidatePath is not strictly needed for signup result usually, but good practice
        revalidatePath("/login");
    } catch (err: any) {
        if (err.digest?.includes('NEXT_REDIRECT')) throw err;
        console.error("Signup action error:", err);
        return redirect("/login?error=Server error during signup");
    }

    redirect("/login?message=新規登録を受け付けました。メールを確認して認証を完了してください。");
}
