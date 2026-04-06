"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import CustomerModal from "@/app/components/CustomerModal";

type CustomerRow = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  lastInteractionDate: string | null;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = search ? `?search=${encodeURIComponent(search)}` : "";
      const res = await fetch(`/api/customers${params}`);
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setCustomers(data);
    } catch {
      console.error("顧客一覧の取得に失敗しました");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchCustomers, 300);
    return () => clearTimeout(timer);
  }, [fetchCustomers]);

  function formatDate(dateStr: string | null) {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("ja-JP");
  }

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-[1.5rem] font-bold text-cb-heading leading-tight">顧客一覧</h1>
          <p className="text-cb-muted text-sm mt-1">顧客情報と対応履歴を一元管理</p>
        </div>
        <div className="mt-3 sm:mt-0">
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-cb-primary rounded hover:bg-cb-primary-dark transition-all duration-150"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            新規顧客を登録
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      <div className="bg-cb-primary-light border border-cb-primary/20 rounded px-4 py-3 mb-6 flex items-start gap-3">
        <svg className="w-5 h-5 text-cb-primary shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-sm text-cb-primary-dark font-medium">
          顧客情報はすべてこのシステムで管理してください（紙・Excel管理は不要です）
        </p>
      </div>

      {/* Customer Block */}
      <div className="bg-cb-block rounded shadow-[0_2px_6px_rgba(0,0,0,0.04)]">
        {/* Block Header */}
        <div className="bg-cb-block-header border-b border-cb-border px-5 py-3.5 rounded-t flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-[1.125rem] font-semibold text-cb-heading m-0">
            顧客リスト
            <span className="ml-2 text-sm font-normal text-cb-muted">
              ({customers.length}件)
            </span>
          </h2>
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="顧客名で検索..."
              className="w-full border border-cb-input-border rounded px-3 py-1.5 text-sm text-cb-text placeholder:text-cb-text-light focus:outline-none focus:border-[#7fb4ea] focus:ring-2 focus:ring-cb-primary/20 transition-all"
            />
            <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cb-text-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Block Content */}
        <div>
          {loading ? (
            <div className="px-5 py-12 text-center text-cb-muted text-sm">
              <svg className="w-6 h-6 animate-spin mx-auto mb-2 text-cb-primary" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              読み込み中...
            </div>
          ) : customers.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <svg className="w-12 h-12 mx-auto mb-3 text-cb-text-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="text-cb-muted text-sm">
                {search
                  ? "検索条件に一致する顧客がありません"
                  : "顧客がまだ登録されていません"}
              </p>
              {!search && (
                <button
                  onClick={() => setModalOpen(true)}
                  className="mt-3 text-sm font-semibold text-cb-primary hover:text-cb-primary-dark"
                >
                  最初の顧客を登録する →
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-cb-muted bg-cb-block-header border-b border-cb-border">
                      顧客名
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-cb-muted bg-cb-block-header border-b border-cb-border hidden sm:table-cell">
                      電話番号
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-cb-muted bg-cb-block-header border-b border-cb-border hidden md:table-cell">
                      メール
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-cb-muted bg-cb-block-header border-b border-cb-border">
                      最終対応日
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-cb-muted bg-cb-block-header border-b border-cb-border w-20">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr
                      key={c.id}
                      className="border-t border-cb-border hover:bg-[#f0f2f5] transition-colors"
                    >
                      <td className="px-4 py-3 align-middle">
                        <Link
                          href={`/customers/${c.id}`}
                          className="text-sm font-semibold text-cb-primary hover:text-cb-primary-dark no-underline"
                        >
                          {c.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-sm text-cb-text align-middle hidden sm:table-cell">
                        {c.phone || <span className="text-cb-text-light">—</span>}
                      </td>
                      <td className="px-4 py-3 text-sm text-cb-text align-middle hidden md:table-cell">
                        {c.email || <span className="text-cb-text-light">—</span>}
                      </td>
                      <td className="px-4 py-3 text-sm text-cb-text align-middle">
                        {c.lastInteractionDate ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-cb-primary-light text-cb-primary">
                            {formatDate(c.lastInteractionDate)}
                          </span>
                        ) : (
                          <span className="text-cb-text-light text-xs">未対応</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center align-middle">
                        <Link
                          href={`/customers/${c.id}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#ebedef] text-cb-muted hover:bg-cb-primary hover:text-white transition-all"
                          title="詳細を見る"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <CustomerModal
        isOpen={modalOpen}
        customer={null}
        onClose={() => setModalOpen(false)}
        onSaved={fetchCustomers}
      />
    </>
  );
}
