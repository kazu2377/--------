"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function AdminSearchFilter({ courses }: { courses: any[] }) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [courseId, setCourseId] = useState(searchParams.get("course_id") || "");
    const [month, setMonth] = useState(searchParams.get("month") || "");

    const handleSearch = () => {
        const params = new URLSearchParams(searchParams.toString());
        if (courseId) params.set("course_id", courseId);
        else params.delete("course_id");

        if (month) params.set("month", month);
        else params.delete("month");

        router.push(`/admin/dashboard?${params.toString()}`);
    };

    return (
        <div className="flex gap-3 items-center">
            <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="bg-primary-light border border-white/10 text-white px-4 py-2.5 rounded-xl text-sm focus:border-accent outline-none bg-indigo-900"
            >
                <option value="">すべてのコース</option>
                {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                ))}
            </select>
            <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="bg-primary-light border border-white/10 text-white px-4 py-2.5 rounded-xl text-sm focus:border-accent outline-none bg-indigo-900"
            />
            <button
                onClick={handleSearch}
                className="bg-accent text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-accent-hover transition-transform hover:-translate-y-px shadow-sm"
            >
                検索
            </button>
        </div>
    );
}
