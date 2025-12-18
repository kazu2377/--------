import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { LogOut, Search, UserPlus } from "lucide-react";

export default async function AdminDashboard() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/login");
    }

    // Fetch students data
    const { data: students } = await supabase
        .from("students")
        .select(`
      *,
      profiles (full_name),
      courses (name),
      applications (*)
    `);

    // KPI Calculations (Simplified for MVP)
    const totalStudents = students?.length || 0;
    // Calculate other KPIs based on applications...

    // Calculate Total Applications
    let totalApplications = 0;
    let passedDocuments = 0;
    let offers = 0;
    let interviews = 0;

    students?.forEach(student => {
        const apps = student.applications || [];
        totalApplications += apps.length;
        passedDocuments += apps.filter((a: any) => a.document_result === '通過').length;
        offers += apps.filter((a: any) => a.has_job_offer).length;
        interviews += apps.filter((a: any) => a.has_interview).length;
    });

    const documentPassRate = totalApplications > 0 ? Math.round((passedDocuments / totalApplications) * 100) : 0;
    const offerRate = interviews > 0 ? Math.round((offers / interviews) * 100) : 0; // Defines as Offer / Interview in original script? Or Offer / Application? Original script: offers / interviews.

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
                    {/* Filters (Simplified UI) */}
                    <div className="flex gap-3">
                        <select className="bg-primary-light border border-white/10 text-white px-4 py-2.5 rounded-xl text-sm focus:border-accent outline-none">
                            <option value="">すべてのコース</option>
                            {(await supabase.from("courses").select("id, name")).data?.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        <input type="month" className="bg-primary-light border border-white/10 text-white px-4 py-2.5 rounded-xl text-sm focus:border-accent outline-none" />
                        <button className="bg-accent text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-accent-hover transition-transform hover:-translate-y-px shadow-sm">
                            検索
                        </button>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-surface p-6 rounded-2xl shadow-sm border border-border hover:-translate-y-1 hover:shadow-md hover:border-accent transition-all duration-300">
                    <h3 className="text-muted text-sm font-semibold uppercase tracking-wider mb-2">応募企業数</h3>
                    <div className="text-4xl font-extrabold text-primary my-2">{totalApplications}</div>
                    <div className="text-sm text-muted">全受講生合計</div>
                </div>
                <div className="bg-surface p-6 rounded-2xl shadow-sm border border-border hover:-translate-y-1 hover:shadow-md hover:border-accent transition-all duration-300">
                    <h3 className="text-muted text-sm font-semibold uppercase tracking-wider mb-2">書類通過率</h3>
                    <div className="text-4xl font-extrabold text-primary my-2">{documentPassRate}%</div>
                    <div className="text-sm text-muted">前月比: <span className="text-emerald-500 font-semibold">-</span></div>
                </div>
                <div className="bg-surface p-6 rounded-2xl shadow-sm border border-border hover:-translate-y-1 hover:shadow-md hover:border-accent transition-all duration-300">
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
                            {students?.map((student: any) => {
                                const apps = student.applications || [];
                                const dPassed = apps.filter((a: any) => a.document_result === '通過').length;
                                const sOffers = apps.filter((a: any) => a.has_job_offer).length;
                                const sInterviews = apps.filter((a: any) => a.has_interview).length;

                                const sDocRate = apps.length > 0 ? Math.round((dPassed / apps.length) * 100) : 0;
                                const sOfferRate = sInterviews > 0 ? Math.round((sOffers / sInterviews) * 100) : 0;

                                return (
                                    <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-medium">{student.student_id}</td>
                                        <td className="px-6 py-4 text-sm font-semibold text-primary">{student.profiles?.full_name}</td>
                                        <td className="px-6 py-4 text-sm text-muted">{(student as any).courses?.name}</td>
                                        <td className="px-6 py-4 text-sm">{apps.length}社</td>
                                        <td className="px-6 py-4 text-sm">{sDocRate}%</td>
                                        <td className="px-6 py-4 text-sm font-bold text-accent">{sOfferRate}%</td>
                                        <td className="px-6 py-4 text-sm">
                                            <button className="border border-border bg-white hover:bg-primary hover:text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors">
                                                詳細
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {(!students || students.length === 0) && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-muted">
                                        受講生データがありません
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
