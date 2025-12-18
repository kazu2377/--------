"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { logActivity } from "@/utils/logger";

export async function login(formData: FormData) {
    const supabase = await createClient();

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        // ログイン失敗ログ（必要に応じて有効化）
        // await logActivity("login_failed", { email, error: error.message });
        return redirect("/login?error=Could not authenticate user");
    }

    // ログインログに記録
    await logActivity("login_success", { email });

    revalidatePath("/", "layout");
    redirect("/");
}
