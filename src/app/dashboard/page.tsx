"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type DashboardData = {
  summary: {
    totalCustomers: number;
    monthlyInteractions: number;
    weeklyInteractions: number;
    customersWithoutInteractions: number;
  };
  recentInteractions: {
    id: string;
    date: string;
    content: string;
    staffName: string;
    customer: { id: string; name: string };
  }[];
  recentCustomers: {
    id: string;
    name: string;
    phone: string | null;
    email: string | null;
    createdAt: string;
  }[];
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setData)
      .catch(() => console.error("ダッシュボードの取得に失敗しました"))
      .finally(() => setLoading(false));
  }, []);

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("ja-JP");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <svg className="w-6 h-6 animate-spin text-cb-primary" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20 text-cb-muted">
        データの取得に失敗しました。ページを更新してください。
      </div>
    );
  }

  const { summary, recentInteractions, recentCustomers } = data;

  return (
    <>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-[1.5rem] font-bold text-cb-heading leading-tight">ダッシュボード</h1>
        <p className="text-cb-muted text-sm mt-1">顧客管理の概況を確認</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <SummaryCard
          label="総顧客数"
          value={summary.totalCustomers}
          color="primary"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <SummaryCard
          label="今月の対応"
          value={summary.monthlyInteractions}
          unit="件"
          color="success"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          }
        />
        <SummaryCard
          label="今週の対応"
          value={summary.weeklyInteractions}
          unit="件"
          color="info"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        <SummaryCard
          label="未対応顧客"
          value={summary.customersWithoutInteractions}
          color={summary.customersWithoutInteractions > 0 ? "warning" : "success"}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Interactions */}
        <div className="bg-cb-block rounded shadow-[0_2px_6px_rgba(0,0,0,0.04)]">
          <div className="bg-cb-block-header border-b border-cb-border px-5 py-3.5 rounded-t flex items-center justify-between">
            <h2 className="text-[1.125rem] font-semibold text-cb-heading m-0">最近の対応履歴</h2>
            <Link href="/customers" className="text-xs font-semibold text-cb-primary hover:text-cb-primary-dark no-underline">
              すべて見る →
            </Link>
          </div>
          {recentInteractions.length === 0 ? (
            <div className="px-5 py-8 text-center text-cb-muted text-sm">
              対応履歴はまだありません
            </div>
          ) : (
            <div className="divide-y divide-cb-border">
              {recentInteractions.map((i) => (
                <div key={i.id} className="px-5 py-3 hover:bg-[#f9fafb] transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <Link
                      href={`/customers/${i.customer.id}`}
                      className="text-sm font-semibold text-cb-primary hover:text-cb-primary-dark no-underline"
                    >
                      {i.customer.name}
                    </Link>
                    <span className="text-xs text-cb-muted">{formatDate(i.date)}</span>
                  </div>
                  <p className="text-sm text-cb-text truncate">{i.content}</p>
                  <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded text-xs font-medium bg-cb-primary-light text-cb-primary">
                    {i.staffName}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Customers */}
        <div className="bg-cb-block rounded shadow-[0_2px_6px_rgba(0,0,0,0.04)]">
          <div className="bg-cb-block-header border-b border-cb-border px-5 py-3.5 rounded-t flex items-center justify-between">
            <h2 className="text-[1.125rem] font-semibold text-cb-heading m-0">最近登録された顧客</h2>
            <Link href="/customers" className="text-xs font-semibold text-cb-primary hover:text-cb-primary-dark no-underline">
              すべて見る →
            </Link>
          </div>
          {recentCustomers.length === 0 ? (
            <div className="px-5 py-8 text-center text-cb-muted text-sm">
              顧客はまだ登録されていません
            </div>
          ) : (
            <div className="divide-y divide-cb-border">
              {recentCustomers.map((c) => (
                <div key={c.id} className="px-5 py-3 hover:bg-[#f9fafb] transition-colors flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/customers/${c.id}`}
                      className="text-sm font-semibold text-cb-primary hover:text-cb-primary-dark no-underline"
                    >
                      {c.name}
                    </Link>
                    <p className="text-xs text-cb-muted mt-0.5 truncate">
                      {[c.phone, c.email].filter(Boolean).join(" / ") || "連絡先未登録"}
                    </p>
                  </div>
                  <span className="text-xs text-cb-text-light whitespace-nowrap shrink-0">
                    {formatDate(c.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function SummaryCard({
  label,
  value,
  unit,
  color,
  icon,
}: {
  label: string;
  value: number;
  unit?: string;
  color: "primary" | "success" | "info" | "warning";
  icon: React.ReactNode;
}) {
  const colorMap = {
    primary: { bg: "bg-cb-primary-light", text: "text-cb-primary", accent: "bg-cb-primary" },
    success: { bg: "bg-[#edf5e0]", text: "text-cb-success-dark", accent: "bg-cb-success" },
    info: { bg: "bg-[#e0f7fa]", text: "text-[#00acc1]", accent: "bg-cb-info" },
    warning: { bg: "bg-[#fff8e1]", text: "text-[#f57f17]", accent: "bg-cb-warning" },
  };
  const c = colorMap[color];

  return (
    <div className="bg-cb-block rounded shadow-[0_2px_6px_rgba(0,0,0,0.04)] overflow-hidden">
      <div className="px-4 py-4 flex items-center gap-3">
        <div className={`w-11 h-11 rounded-lg ${c.bg} flex items-center justify-center ${c.text} shrink-0`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-cb-muted mb-0.5">{label}</p>
          <p className={`text-xl font-bold ${c.text}`}>
            {value.toLocaleString()}
            {unit && <span className="text-sm font-medium ml-0.5">{unit}</span>}
          </p>
        </div>
      </div>
      <div className={`h-1 ${c.accent}`} />
    </div>
  );
}
