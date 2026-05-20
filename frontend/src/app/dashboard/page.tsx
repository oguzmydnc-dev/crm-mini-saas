"use client";

import { AppShell } from "@/components/AppShell";
import { PaymentStatusBadge, OrderStatusBadge } from "@/components/StatusBadge";
import { EmptyState, ErrorBanner, LoadingState, PageHeader, RetryButton } from "@/components/Ui";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { api, ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { DashboardSummary } from "@/types";
import { MessageSquareText, PackagePlus, UserPlus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

const metrics = [
  ["totalCustomers", "Toplam Müşteri"],
  ["activeOrders", "Aktif Sipariş"],
  ["ordersWaitingForPayment", "Ödeme Bekliyor"],
  ["ordersReadyForDelivery", "Teslimata Hazır"],
  ["todaysOrderCount", "Bugünkü Sipariş"],
] as const;

export default function DashboardPage() {
  const authReady = useAuthGuard();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setSummary(await api.dashboard.summary());
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Dashboard yüklenemedi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authReady) {
      void load();
    }
  }, [authReady]);

  return (
    <AppShell>
      <PageHeader title="Dashboard" />
      <div className="grid gap-4">
        <ErrorBanner message={error} />
        {error && !loading ? <RetryButton onClick={() => void load()} /> : null}
        {loading ? <LoadingState /> : null}

        {!loading && summary ? (
          <div className="grid gap-5">
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {metrics.map(([key, label]) => (
                <div key={key} className="card-surface rounded-lg p-4">
                  <div className="text-sm text-[var(--muted)]">{label}</div>
                  <div className="mt-2 text-3xl font-semibold">{summary[key]}</div>
                </div>
              ))}
            </section>

            <section className="grid gap-3 sm:grid-cols-3">
              <QuickAction href="/customers/new" icon={<UserPlus size={18} />} label="Yeni Müşteri" />
              <QuickAction href="/orders/new" icon={<PackagePlus size={18} />} label="Yeni Sipariş" />
              <QuickAction href="/templates" icon={<MessageSquareText size={18} />} label="Şablonlar" />
            </section>

            <section className="grid gap-3">
              <h2 className="text-lg font-semibold">Son Güncellenen Siparişler</h2>
              {summary.recentlyUpdatedOrders.length === 0 ? (
                <EmptyState title="Henüz sipariş yok" />
              ) : (
                <div className="overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--panel)] shadow-sm">
                  {summary.recentlyUpdatedOrders.map((order) => (
                    <Link
                      key={order.id}
                      href={`/orders/${order.id}`}
                      className="focus-ring grid gap-2 border-b border-[var(--line)] p-4 last:border-b-0 hover:bg-[var(--hover)] sm:grid-cols-[1fr_auto] sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{order.orderCode}</span>
                          <OrderStatusBadge status={order.status} />
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </div>
                        <div className="mt-1 truncate text-sm text-[var(--muted)]">
                          {order.customer.fullName} · {order.title}
                        </div>
                      </div>
                      <div className="text-sm font-semibold">{formatMoney(order.totalAmount, order.currency)}</div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}

function QuickAction({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-4 py-3 text-sm font-semibold shadow-sm hover:bg-[var(--hover)]"
    >
      {icon}
      {label}
    </Link>
  );
}
