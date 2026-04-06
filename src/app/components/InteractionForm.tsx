"use client";

import { useState } from "react";

type Props = {
  customerId: string;
  onSaved: () => void;
};

export default function InteractionForm({ customerId, onSaved }: Props) {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [content, setContent] = useState("");
  const [staffName, setStaffName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) {
      setError("対応内容は必須です");
      return;
    }
    if (!staffName.trim()) {
      setError("担当者名は必須です");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess(false);

    try {
      const res = await fetch("/api/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId, date, content, staffName }),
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

      setContent("");
      setStaffName("");
      setDate(new Date().toISOString().split("T")[0]);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存に失敗しました");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-[#fceaea] border border-cb-danger/20 text-cb-danger rounded px-3 py-2 text-sm font-medium flex items-center gap-2">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}
      {success && (
        <div className="bg-[#edf5e0] border border-cb-success/20 text-cb-success-dark rounded px-3 py-2 text-sm font-medium flex items-center gap-2">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          対応履歴を追加しました
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-cb-heading mb-1.5">
            日付
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border border-cb-input-border rounded px-3 py-2 text-sm text-cb-text focus:outline-none focus:border-[#7fb4ea] focus:ring-2 focus:ring-cb-primary/20 transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-cb-heading mb-1.5">
            担当者 <span className="text-cb-danger">*</span>
          </label>
          <input
            type="text"
            value={staffName}
            onChange={(e) => setStaffName(e.target.value)}
            className="w-full border border-cb-input-border rounded px-3 py-2 text-sm text-cb-text placeholder:text-cb-text-light focus:outline-none focus:border-[#7fb4ea] focus:ring-2 focus:ring-cb-primary/20 transition-all"
            placeholder="例：田中"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-cb-heading mb-1.5">
          対応内容 <span className="text-cb-danger">*</span>
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          className="w-full border border-cb-input-border rounded px-3 py-2 text-sm text-cb-text placeholder:text-cb-text-light focus:outline-none focus:border-[#7fb4ea] focus:ring-2 focus:ring-cb-primary/20 transition-all resize-none"
          placeholder="対応内容を入力してください"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-cb-success rounded hover:bg-cb-success-dark disabled:opacity-50 transition-all duration-150"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {saving ? "保存中..." : "履歴を追加"}
        </button>
      </div>
    </form>
  );
}
