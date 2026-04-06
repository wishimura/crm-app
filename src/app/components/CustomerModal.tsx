"use client";

import { useState, useEffect } from "react";

type Customer = {
  id?: string;
  name: string;
  phone: string | null;
  email: string | null;
  memo: string | null;
};

type Props = {
  isOpen: boolean;
  customer: Customer | null;
  onClose: () => void;
  onSaved: () => void;
};

export default function CustomerModal({
  isOpen,
  customer,
  onClose,
  onSaved,
}: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [memo, setMemo] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (customer) {
      setName(customer.name || "");
      setPhone(customer.phone || "");
      setEmail(customer.email || "");
      setMemo(customer.memo || "");
    } else {
      setName("");
      setPhone("");
      setEmail("");
      setMemo("");
    }
    setError("");
  }, [customer, isOpen]);

  if (!isOpen) return null;

  const isEdit = !!customer?.id;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("顧客名は必須です");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const url = isEdit ? `/api/customers/${customer!.id}` : "/api/customers";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, memo }),
      });

      if (!res.ok) {
        let message = "保存に失敗しました";
        try {
          const data = await res.json();
          message = data.error || message;
        } catch {
          // empty response body
        }
        throw new Error(message);
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存に失敗しました");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-cb-block rounded-lg shadow-xl w-full max-w-lg overflow-hidden">
        {/* Modal Header - Themed */}
        <div className="bg-cb-primary px-6 py-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white m-0">
            {isEdit ? "顧客情報を編集" : "新規顧客を登録"}
          </h2>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5 space-y-4">
            {error && (
              <div className="bg-[#fceaea] border border-cb-danger/20 text-cb-danger rounded px-4 py-2.5 text-sm font-medium flex items-center gap-2">
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-cb-heading mb-1.5">
                顧客名 <span className="text-cb-danger">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-cb-input-border rounded px-3 py-2 text-sm text-cb-text placeholder:text-cb-text-light focus:outline-none focus:border-[#7fb4ea] focus:ring-2 focus:ring-cb-primary/20 transition-all"
                placeholder="例：株式会社○○"
                autoFocus
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-cb-heading mb-1.5">
                  電話番号
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-cb-input-border rounded px-3 py-2 text-sm text-cb-text placeholder:text-cb-text-light focus:outline-none focus:border-[#7fb4ea] focus:ring-2 focus:ring-cb-primary/20 transition-all"
                  placeholder="例：03-1234-5678"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-cb-heading mb-1.5">
                  メールアドレス
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-cb-input-border rounded px-3 py-2 text-sm text-cb-text placeholder:text-cb-text-light focus:outline-none focus:border-[#7fb4ea] focus:ring-2 focus:ring-cb-primary/20 transition-all"
                  placeholder="例：info@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-cb-heading mb-1.5">
                メモ
              </label>
              <textarea
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                rows={3}
                className="w-full border border-cb-input-border rounded px-3 py-2 text-sm text-cb-text placeholder:text-cb-text-light focus:outline-none focus:border-[#7fb4ea] focus:ring-2 focus:ring-cb-primary/20 transition-all resize-none"
                placeholder="顧客に関するメモを入力"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 bg-cb-block-header border-t border-cb-border flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-cb-muted bg-[#ebedef] rounded hover:bg-[#dcdfe3] transition-all"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-cb-primary rounded hover:bg-cb-primary-dark disabled:opacity-50 transition-all"
            >
              {saving ? "保存中..." : isEdit ? "更新する" : "登録する"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
