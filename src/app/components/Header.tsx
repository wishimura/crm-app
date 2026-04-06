"use client";

import { useState } from "react";

export default function Header() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      {/* Mobile sidebar toggle overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <header className="bg-white border-b border-cb-border h-16 flex items-center px-5 sticky top-0 z-30">
        {/* Mobile menu button */}
        <button
          className="lg:hidden mr-4 p-1.5 text-cb-text hover:text-cb-heading rounded"
          onClick={() => {
            setSidebarOpen(!sidebarOpen);
            const sidebar = document.getElementById("sidebar");
            if (sidebar) {
              sidebar.classList.toggle("-translate-x-full");
            }
          }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="flex-1" />

        {/* User area */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-cb-primary flex items-center justify-center text-white text-xs font-semibold">
            U
          </div>
        </div>
      </header>
    </>
  );
}
