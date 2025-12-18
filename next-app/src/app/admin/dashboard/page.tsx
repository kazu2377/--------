import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { LogOut, UserPlus } from "lucide-react";
import AdminSearchFilter from "@/components/AdminSearchFilter";
import StudentEditModal from "@/components/StudentEditModal";

export default async function AdminDashboard({
    searchParams,
}: {
    searchParams: Promise<{ course_id?: string; month?: string }>;
}) {
    const params = await searchParams;
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/login");
    }

    // Fetch courses for the filter and modals
    const { data: courses } = await supabase.from("courses").select("*");

    // Build the query with filters
    let query = supabase
        .from("students")
        .select(`
            *,
            profiles (full_name),
            courses (name),
            applications (*)
        `);

    if (params.course_id) {
        query = query.eq("course_id", params.course_id);
    }

    // Simplistic month filter (checks if graduation_date or created_at matches)
    // For this MVP, let's filter by graduation_date if it starts with the month string (YYYY-MM)
    if (params.month) {
        query = query.gte("updated_at", `${params.month}-01`).lt("updated_at", `${params.month}-31`); // Placeholder logic
    }

    const { data: students } = await query;

    // KPI Calculations
    const totalApplications = students?.reduce((acc, s) => acc + (s.applications?.length || 0), 0) || 0;
    const passedDocs = students?.reduce((acc, s) => acc + (s.applications?.filter((a: any) => a.document_result === '通過').length || 0), 0) || 0;
    const totalOffers = students?.reduce((acc, s) => acc + (s.applications?.filter((a: any) => a.has_job_offer).length || 0), 0) || 0;
    const totalInterviews = students?.reduce((acc, s) => acc + (s.applications?.filter((a: any) => a.has_interview).length || 0), 0) || 0;

    const docRate = totalApplications > 0 ? Math.round((passedDocs / totalApplications) * 100) : 0;
    const offerRate = totalInterviews > 0 ? Math.round((totalOffers / totalInterviews) * 100) : 0;

    return (
        <div className="container mx-auto p-6 max-w-7xl">
            <header className="bg-primary rounded-2xl shadow-lg p-8 mb-8 flex flex-wrap justify-between items-center gap-5">
                <h1 className="text-white text-2xl font-bold tracking-tight">就職支援管理システム</h1>
                <div className="flex gap-3">
                    <form action={async () => {
                        "use server";
                        const supabase = await createClient();
                        await supabase.auth.signOut();
                        redirect("/login");
                    }}>
                        <button className="flex items-center gap-2 px-4 py-2 bg-transparent border border-white/20 text-white rounded-md hover:bg-white/10 transition-colors">
                            <LogOut size={16} />
                            ログアウト
                        </button>
                    </form>
                </div>
                <div className="w-full flex gap-3 items-center">
                    <AdminSearchFilter courses={courses || []} />
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-surface p-6 rounded-2xl shadow-sm border border-border">
                    <h3 className="text-muted text-sm font-semibold uppercase tracking-wider mb-2">応募企業数</h3>
                    <div className="text-4xl font-extrabold text-primary my-2">{totalApplications}</div>
                    <div className="text-sm text-muted">検索条件の合計</div>
                </div>
                <div className="bg-surface p-6 rounded-2xl shadow-sm border border-border">
                    <h3 className="text-muted text-sm font-semibold uppercase tracking-wider mb-2">書類通過率</h3>
                    <div className="text-4xl font-extrabold text-primary my-2">{docRate}%</div>
                    <div className="text-sm text-muted">対象受講生の平均</div>
                </div>
                <div className="bg-surface p-6 rounded-2xl shadow-sm border border-border">
                    <h3 className="text-muted text-sm font-semibold uppercase tracking-wider mb-2">内定率</h3>
                    <div className="text-4xl font-extrabold text-primary my-2">{offerRate}%</div>
                    <div className="text-sm text-muted">目標: <span className="text-primary font-semibold">60%</span></div>
                </div>
            </div>

            <div className="bg-surface rounded-2xl shadow-sm border border-border overflow-hidden">
                <div className="p-6 border-b border-border flex justify-between items-center bg-white">
                    <h2 className="text-xl font-bold text-primary">受講生一覧</h2>
                    <button className="bg-primary text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-primary-light flex items-center gap-2 transition-transform hover:-translate-y-px">
                        <UserPlus size={18} />
                        新規登録
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50 border-b border-border">
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted">受講生ID</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted">氏名</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted">コース名</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted">応募数</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted">書類率</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted">内定率</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted">アクション</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {students?.map((s: any) => {
                                const apps = s.applications || [];
                                const dPass = apps.filter((a: any) => a.document_result === '通過').length;
                                const sOff = apps.filter((a: any) => a.has_job_offer).length;
                                const sInt = apps.filter((a: any) => a.has_interview).length;

                                const sDocR = apps.length > 0 ? Math.round((dPass / apps.length) * 100) : 0;
                                const sOffR = sInt > 0 ? Math.round((sOff / sInt) * 100) : 0;

                                return (
                                    <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-medium">{s.student_id}</td>
                                        <td className="px-6 py-4 text-sm font-semibold text-primary">{s.profiles?.full_name}</td>
                                        <td className="px-6 py-4 text-sm text-muted">{s.courses?.name}</td>
                                        <td className="px-6 py-4 text-sm">{apps.length}社</td>
                                        <td className="px-6 py-4 text-sm">{sDocR}%</td>
                                        <td className="px-6 py-4 text-sm font-bold text-accent">{sOffR}%</td>
                                        <td className="px-6 py-4 text-sm">
                                            <StudentEditModal student={s} courses={courses || []} />
                                        </td>
                                    </tr>
                                );
                            })}
                            {(!students || students.length === 0) && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-muted">
                                        該当する受講生がいません
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
