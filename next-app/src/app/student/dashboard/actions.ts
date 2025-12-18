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
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    const company = formData.get("company") as string;
    const position = formData.get("position") as string;
    const application_date = formData.get("application_date") as string;
    const source = formData.get("source") as string;
    const status = formData.get("status") as string;
    const document_result = formData.get("document_result") as string;
    const resume_created = formData.get("resume_created") === "on";
    const work_history_created = formData.get("work_history_created") === "on";
    const portfolio_submitted = formData.get("portfolio_submitted") === "on";
    const has_interview = formData.get("has_interview") === "on";
    const has_job_offer = formData.get("has_job_offer") === "on";

    const { error } = await supabase
        .from("applications")
        .update({
            company,
            position,
            application_date: application_date || null,
            source,
            status,
            document_result,
            resume_created,
            work_history_created,
            portfolio_submitted,
            has_interview,
            has_job_offer,
        })
        .eq("id", id)
        .eq("student_id", user.id); // Security: ensure it belongs to the user

    if (error) {
        console.error("Update application error:", error);
        return { error: error.message };
    }

    revalidatePath("/student/dashboard");
    return { success: true };
}
