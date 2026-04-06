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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500 text-sm">読み込み中...</p>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">顧客が見つかりません</p>
          <Link href="/customers" className="text-blue-600 hover:underline text-sm">
            顧客一覧に戻る
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm">
          <Link href="/customers" className="text-blue-600 hover:underline">
            顧客一覧
          </Link>
          <span className="mx-2 text-gray-400">/</span>
          <span className="text-gray-600">{customer.name}</span>
        </nav>

        {/* Customer Info Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900">
              {customer.name}
            </h1>
            <button
              onClick={() => setEditOpen(true)}
              className="px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-300 rounded-md hover:bg-blue-50"
            >
              編集
            </button>
          </div>
          <div className="px-6 py-4">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  電話番号
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {customer.phone || "未登録"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  メールアドレス
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {customer.email || "未登録"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  登録日
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formatDateTime(customer.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  最終更新日
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formatDateTime(customer.updatedAt)}
                </dd>
              </div>
            </dl>
            {customer.memo && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                  メモ
                </dt>
                <dd className="text-sm text-gray-900 whitespace-pre-wrap">
                  {customer.memo}
                </dd>
              </div>
            )}
          </div>
        </div>

        {/* Interaction Form */}
        <div className="mb-6">
          <InteractionForm
            customerId={customer.id}
            onSaved={fetchCustomer}
          />
        </div>

        {/* Interaction History */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              対応履歴
              <span className="ml-2 text-sm font-normal text-gray-500">
                ({customer.interactions.length}件)
              </span>
            </h2>
          </div>
          {customer.interactions.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500 text-sm">
              対応履歴はまだありません。上のフォームから追加してください。
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {customer.interactions.map((interaction) => (
                <div key={interaction.id} className="px-6 py-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-medium text-gray-900">
                      {formatDate(interaction.date)}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                      {interaction.staffName}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {interaction.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CustomerModal
        isOpen={editOpen}
        customer={customer}
        onClose={() => setEditOpen(false)}
        onSaved={fetchCustomer}
      />
    </div>
  );
}
