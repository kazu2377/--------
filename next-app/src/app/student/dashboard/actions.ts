"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function addApplication(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    const company = formData.get("company") as string;
    const position = formData.get("position") as string;
    const application_date = formData.get("application_date") as string;
    const source = formData.get("source") as string;

    const { error } = await supabase.from("applications").insert({
        student_id: user.id,
        company,
        position,
        application_date: application_date || null,
        source,
        status: "応募中",
    });

    if (error) {
        console.error("Add application error:", error);
        return { error: error.message };
    }

    revalidatePath("/student/dashboard");
    return { success: true };
}

export async function updateApplication(id: string, formData: FormData) {
    // 編集用のアクション（将来的に使用）
}
