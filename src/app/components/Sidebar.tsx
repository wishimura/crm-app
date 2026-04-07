"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    {
      heading: "メインメニュー",
      items: [
        {
          label: "ダッシュボード",
          href: "/dashboard",
          icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          ),
        },
      ],
    },
    {
      heading: "顧客管理",
      items: [
        {
          label: "顧客一覧",
          href: "/customers",
          icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          ),
        },
      ],
    },
  ];

  return (
    <nav
      id="sidebar"
      className="fixed top-0 left-0 bottom-0 w-60 bg-cb-sidebar overflow-y-auto z-50 flex flex-col"
    >
      {/* Brand */}
      <div className="h-16 px-5 flex items-center bg-cb-sidebar-brand shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2.5 text-white no-underline">
          <span className="w-8 h-8 bg-cb-primary rounded flex items-center justify-center text-white font-bold text-sm">
            CRM
          </span>
          <span className="font-semibold text-lg tracking-tight">顧客管理</span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="py-3 flex-1">
        {navItems.map((section) => (
          <div key={section.heading}>
            <div className="px-5 pt-5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/35">
              {section.heading}
            </div>
            {section.items.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  className={`flex items-center gap-3 px-5 py-2 text-[13px] font-semibold transition-all duration-100 no-underline ${
                    isActive
                      ? "text-white bg-black/20"
                      : "text-white/65 hover:text-white hover:bg-black/15"
                  }`}
                >
                  <span className={isActive ? "text-white/75" : "text-white/35"}>
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
