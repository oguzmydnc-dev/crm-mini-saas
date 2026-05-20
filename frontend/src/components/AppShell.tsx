"use client";

import { clearSession, getStoredUser, getToken } from "@/lib/auth";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BarChart3, LogOut, MessageSquareText, Package, Settings, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/customers", label: "Müşteriler", icon: Users },
  { href: "/orders", label: "Siparişler", icon: Package },
  { href: "/templates", label: "Şablonlar", icon: MessageSquareText },
  { href: "/settings", label: "Ayarlar", icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [businessName, setBusinessName] = useState("ShopReply CRM");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!getToken()) {
      setBusinessName("ShopReply CRM");
      router.replace("/login");
      return;
    }
    setBusinessName(getStoredUser()?.businessName ?? "ShopReply CRM");
  }, [router]);

  function logout() {
    clearSession();
    setBusinessName("ShopReply CRM");
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--panel)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-3">
            <Link href="/dashboard" className="focus-ring flex min-w-0 items-center gap-2 rounded-md">
              <span className="grid h-10 w-10 place-items-center rounded-md bg-[var(--accent)] text-sm font-bold text-[var(--accent-contrast)] shadow-sm">
                SR
              </span>
              <span className="truncate text-base font-semibold tracking-normal">{businessName}</span>
            </Link>
            <div className="flex items-center gap-2 lg:hidden">
              <ThemeToggle />
              <button
                type="button"
                onClick={logout}
                disabled={!mounted}
                className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--panel-soft)] text-[var(--muted)] shadow-sm hover:bg-[var(--hover)] hover:text-[var(--foreground)]"
                aria-label="Çıkış yap"
                title="Çıkış yap"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`focus-ring inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                      : "text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--foreground)]"
                  }`}
                >
                  <Icon size={17} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            <button
              type="button"
              onClick={logout}
              disabled={!mounted}
              className="focus-ring inline-flex items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-sm font-medium text-[var(--muted)] shadow-sm hover:bg-[var(--hover)] hover:text-[var(--foreground)]"
            >
              <LogOut size={17} />
              Çıkış
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
    </div>
  );
}
