"use client";

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import CustomerModal from "@/app/components/CustomerModal";
import InteractionForm from "@/app/components/InteractionForm";

type Interaction = {
  id: string;
  date: string;
  content: string;
  staffName: string;
  createdAt: string;
};

type CustomerDetail = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  memo: string | null;
  createdAt: string;
  updatedAt: string;
  interactions: Interaction[];
};

export default function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);

  const fetchCustomer = useCallback(async () => {
    try {
      const res = await fetch(`/api/customers/${id}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setCustomer(data);
    } catch {
      console.error("顧客情報の取得に失敗しました");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCustomer();
  }, [fetchCustomer]);

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("ja-JP");
  }

  function formatDateTime(dateStr: string) {
    return new Date(dateStr).toLocaleString("ja-JP");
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

  if (!customer) {
    return (
      <div className="text-center py-20">
        <svg className="w-12 h-12 mx-auto mb-3 text-cb-text-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 20a8 8 0 100-16 8 8 0 000 16z" />
        </svg>
        <p className="text-cb-muted mb-3">顧客が見つかりません</p>
        <Link
          href="/customers"
          className="text-sm font-semibold text-cb-primary hover:text-cb-primary-dark no-underline"
        >
          ← 顧客一覧に戻る
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* Breadcrumb */}
      <nav className="mb-4 text-sm flex items-center gap-2 text-cb-muted">
        <Link href="/customers" className="text-cb-primary hover:text-cb-primary-dark no-underline font-medium">
          顧客一覧
        </Link>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-cb-heading font-medium">{customer.name}</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-[1.5rem] font-bold text-cb-heading leading-tight">{customer.name}</h1>
        <div className="mt-3 sm:mt-0 flex gap-2">
          <button
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-cb-primary bg-cb-primary-light border border-cb-primary/20 rounded hover:bg-cb-primary hover:text-white transition-all duration-150"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            編集
          </button>
        </div>
      </div>

      {/* Info Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <InfoCard
          label="電話番号"
          value={customer.phone || "未登録"}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          }
        />
        <InfoCard
          label="メールアドレス"
          value={customer.email || "未登録"}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          }
        />
        <InfoCard
          label="登録日"
          value={formatDateTime(customer.createdAt)}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        <InfoCard
          label="対応件数"
          value={`${customer.interactions.length} 件`}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
      </div>

      {/* Memo Block */}
      {customer.memo && (
        <div className="bg-cb-block rounded shadow-[0_2px_6px_rgba(0,0,0,0.04)] mb-6">
          <div className="bg-cb-block-header border-b border-cb-border px-5 py-3 rounded-t">
            <h2 className="text-sm font-semibold text-cb-heading m-0">メモ</h2>
          </div>
          <div className="px-5 py-4">
            <p className="text-sm text-cb-text whitespace-pre-wrap leading-relaxed">{customer.memo}</p>
          </div>
        </div>
      )}

      {/* Interaction Form */}
      <div className="bg-cb-block rounded shadow-[0_2px_6px_rgba(0,0,0,0.04)] mb-6">
        <div className="bg-cb-primary border-b border-cb-border px-5 py-3 rounded-t">
          <h2 className="text-sm font-semibold text-white m-0">対応履歴を追加</h2>
        </div>
        <div className="px-5 py-4">
          <InteractionForm customerId={customer.id} onSaved={fetchCustomer} />
        </div>
      </div>

      {/* Interaction History */}
      <div className="bg-cb-block rounded shadow-[0_2px_6px_rgba(0,0,0,0.04)]">
        <div className="bg-cb-block-header border-b border-cb-border px-5 py-3.5 rounded-t flex items-center justify-between">
          <h2 className="text-[1.125rem] font-semibold text-cb-heading m-0">
            対応履歴
          </h2>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cb-primary-light text-cb-primary">
            {customer.interactions.length} 件
          </span>
        </div>
        {customer.interactions.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <svg className="w-10 h-10 mx-auto mb-2 text-cb-text-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-cb-muted text-sm">対応履歴はまだありません</p>
            <p className="text-cb-text-light text-xs mt-1">上のフォームから最初の履歴を追加してください</p>
          </div>
        ) : (
          <div className="divide-y divide-cb-border">
            {customer.interactions.map((interaction) => (
              <div key={interaction.id} className="px-5 py-4 hover:bg-[#f9fafb] transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold bg-cb-block-header text-cb-heading border border-cb-border">
                    {formatDate(interaction.date)}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-cb-primary-light text-cb-primary">
                    {interaction.staffName}
                  </span>
                </div>
                <p className="text-sm text-cb-text whitespace-pre-wrap leading-relaxed">
                  {interaction.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <CustomerModal
        isOpen={editOpen}
        customer={customer}
        onClose={() => setEditOpen(false)}
        onSaved={fetchCustomer}
      />
    </>
  );
}

function InfoCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-cb-block rounded shadow-[0_2px_6px_rgba(0,0,0,0.04)] px-5 py-4 flex items-center gap-4">
      <div className="w-10 h-10 rounded-lg bg-cb-primary-light flex items-center justify-center text-cb-primary shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-cb-muted mb-0.5">{label}</p>
        <p className="text-sm font-semibold text-cb-heading truncate">{value}</p>
      </div>
    </div>
  );
}
