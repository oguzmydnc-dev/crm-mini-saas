"use client";

import { AppShell } from "@/components/AppShell";
import { PaymentStatusBadge, OrderStatusBadge } from "@/components/StatusBadge";
import { EmptyState, ErrorBanner, inputClass, LoadingState, PageHeader, RetryButton, secondaryButtonClass } from "@/components/Ui";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { api, ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { orderStatusLabels, orderStatuses, paymentStatusLabels, paymentStatuses } from "@/lib/labels";
import type { Order, OrderStatus, PaymentStatus } from "@/types";
import Link from "next/link";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";

export default function OrdersPage() {
  const authReady = useAuthGuard();
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setOrders(await api.orders.list({ search, status, paymentStatus }));
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Siparişler yüklenemedi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authReady) {
      void load();
    }
  }, [authReady]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void load();
  }

  return (
    <AppShell>
      <PageHeader title="Siparişler" actionHref="/orders/new" actionLabel="Yeni Sipariş" />
      <div className="grid gap-4">
        <form onSubmit={submit} className="grid gap-2 md:grid-cols-[1fr_180px_180px_auto]">
          <input className={inputClass} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Müşteri, telefon veya sipariş kodu" />
          <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as OrderStatus | "")}>
            <option value="">Tüm durumlar</option>
            {orderStatuses.map((item) => (
              <option key={item} value={item}>
                {orderStatusLabels[item]}
              </option>
            ))}
          </select>
          <select className={inputClass} value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value as PaymentStatus | "")}>
            <option value="">Tüm ödemeler</option>
            {paymentStatuses.map((item) => (
              <option key={item} value={item}>
                {paymentStatusLabels[item]}
              </option>
            ))}
          </select>
          <button className={secondaryButtonClass} type="submit">
            Filtrele
          </button>
        </form>
        <ErrorBanner message={error} />
        {error && !loading ? <RetryButton onClick={() => void load()} /> : null}
        {loading ? <LoadingState /> : null}
        {!loading && !error && orders.length === 0 ? <EmptyState title="Henüz sipariş yok" /> : null}
        {!loading && orders.length > 0 ? (
          <div className="overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--panel)] shadow-sm">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="focus-ring grid gap-2 border-b border-[var(--line)] p-4 last:border-b-0 hover:bg-[var(--hover)] lg:grid-cols-[1fr_auto] lg:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{order.orderCode}</span>
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </div>
                  <div className="mt-1 text-sm text-[var(--muted)]">
                    {order.customer.fullName} · {order.title}
                  </div>
                  {order.paymentNote ? <div className="mt-1 text-sm text-[var(--muted)]">{order.paymentNote}</div> : null}
                </div>
                <div className="text-sm font-semibold">{formatMoney(order.totalAmount, order.currency)}</div>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
