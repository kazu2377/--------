"use client";

import { useState } from "react";
import { Edit2, X } from "lucide-react";
import { updateApplication } from "@/app/student/dashboard/actions";

export default function EditApplicationModal({ application }: { application: any }) {
    const [isOpen, setIsOpen] = useState(false);
    const [isPending, setIsPending] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsPending(true);

        const formData = new FormData(e.currentTarget);
        const result = await updateApplication(application.id, formData);

        setIsPending(false);
        if (result?.success) {
            setIsOpen(false);
        } else if (result?.error) {
            alert("エラーが発生しました: " + result.error);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="text-xs border border-border bg-slate-50 px-2 py-1 rounded hover:bg-white hover:border-accent flex items-center gap-1"
            >
                <Edit2 size={12} />
                編集
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="p-6 border-b border-border flex justify-between items-center bg-slate-50">
                            <h2 className="text-lg font-bold text-primary">応募情報の編集</h2>
                            <button onClick={() => setIsOpen(false)} className="text-muted hover:text-primary transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-semibold text-primary mb-1">企業名 *</label>
                                    <input
                                        name="company"
                                        type="text"
                                        required
                                        defaultValue={application.company}
                                        className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-primary mb-1">職種</label>
                                    <input
                                        name="position"
                                        type="text"
                                        defaultValue={application.position}
                                        className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-primary mb-1">応募日</label>
                                    <input
                                        name="application_date"
                                        type="date"
                                        defaultValue={application.application_date}
                                        className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-primary mb-1">応募経路</label>
                                    <select
                                        name="source"
                                        defaultValue={application.source}
                                        className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent outline-none bg-white font-sans"
                                    >
                                        <option value="ハローワーク">ハローワーク</option>
                                        <option value="リクナビNEXT">リクナビNEXT</option>
                                        <option value="Wantedly">Wantedly</option>
                                        <option value="Green">Green</option>
                                        <option value="学校紹介">学校紹介</option>
                                        <option value="自己開拓">自己開拓</option>
                                        <option value="その他">その他</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-primary mb-1">ステータス</label>
                                    <select
                                        name="status"
                                        defaultValue={application.status}
                                        className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent outline-none bg-white font-sans"
                                    >
                                        <option value="応募中">応募中</option>
                                        <option value="書類通過">書類通過</option>
                                        <option value="一次面接">一次面接</option>
                                        <option value="二次面接">二次面接</option>
                                        <option value="最終面接">最終面接</option>
                                        <option value="内定">内定</option>
                                        <option value="不採用">不採用</option>
                                        <option value="辞退">辞退</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-primary mb-1">書類結果</label>
                                    <select
                                        name="document_result"
                                        defaultValue={application.document_result || "審査中"}
                                        className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent outline-none bg-white font-sans"
                                    >
                                        <option value="審査中">審査中</option>
                                        <option value="通過">通過</option>
                                        <option value="不通過">不通過</option>
                                    </select>
                                </div>
                            </div>

                            <div className="bg-slate-50 p-4 rounded-xl border border-border space-y-3">
                                <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">準備・チェック項目</p>
                                <div className="grid grid-cols-2 gap-3">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input name="resume_created" type="checkbox" defaultChecked={application.resume_created} className="w-4 h-4 rounded text-accent" />
                                        <span className="text-sm font-medium">履歴書OK</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input name="work_history_created" type="checkbox" defaultChecked={application.work_history_created} className="w-4 h-4 rounded text-accent" />
                                        <span className="text-sm font-medium">職歴書OK</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input name="portfolio_submitted" type="checkbox" defaultChecked={application.portfolio_submitted} className="w-4 h-4 rounded text-accent" />
                                        <span className="text-sm font-medium">PF提出OK</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input name="has_interview" type="checkbox" defaultChecked={application.has_interview} className="w-4 h-4 rounded text-accent" />
                                        <span className="text-sm font-medium">面接あり</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input name="has_job_offer" type="checkbox" defaultChecked={application.has_job_offer} className="w-4 h-4 rounded text-accent" />
                                        <span className="text-sm font-medium">内定あり</span>
                                    </label>
                                </div>
                            </div>

                            <div className="pt-2 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    className="flex-1 px-4 py-2 border border-border rounded-lg font-semibold text-muted hover:bg-slate-50 transition-colors"
                                >
                                    キャンセル
                                </button>
                                <button
                                    type="submit"
                                    disabled={isPending}
                                    className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-light transition-colors disabled:opacity-50"
                                >
                                    {isPending ? "更新中..." : "変更を保存"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
