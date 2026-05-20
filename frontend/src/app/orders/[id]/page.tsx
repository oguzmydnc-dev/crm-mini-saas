"use client";

import { AppShell } from "@/components/AppShell";
import { OrderForm } from "@/components/OrderForm";
import { PaymentStatusBadge, OrderStatusBadge } from "@/components/StatusBadge";
import { ErrorBanner, LoadingState, PageHeader, RetryButton, secondaryButtonClass } from "@/components/Ui";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { api, ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { Customer, Order, OrderRequest } from "@/types";
import { Archive, MessageSquareText } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function OrderDetailPage() {
  const authReady = useAuthGuard();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [nextOrder, nextCustomers] = await Promise.all([api.orders.get(params.id), api.customers.list()]);
      setOrder(nextOrder);
      setCustomers(nextCustomers);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Sipariş yüklenemedi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authReady) {
      void load();
    }
  }, [authReady, params.id]);

  async function submit(request: OrderRequest) {
    setSaving(true);
    setError(null);
    try {
      await api.orders.update(params.id, request);
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Sipariş güncellenemedi");
    } finally {
      setSaving(false);
    }
  }

  async function archive() {
    setError(null);
    try {
      await api.orders.archive(params.id);
      router.replace("/orders");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Sipariş arşivlenemedi");
    }
  }

  return (
    <AppShell>
      <PageHeader title="Sipariş Detayı" />
      <div className="grid gap-4">
        <ErrorBanner message={error} />
        {error && !loading ? <RetryButton onClick={() => void load()} /> : null}
        {loading ? <LoadingState /> : null}
        {!loading && order ? (
          <>
            <section className="card-surface flex flex-col gap-3 rounded-lg p-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xl font-semibold">{order.orderCode}</span>
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
                <div className="mt-1 text-sm text-[var(--muted)]">
                  {order.customer.fullName} · {order.title} · {formatMoney(order.totalAmount, order.currency)}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link className={secondaryButtonClass} href={`/templates?orderId=${order.id}`}>
                  <MessageSquareText size={17} />
                  WhatsApp Mesajı Oluştur
                </Link>
                <button type="button" className={secondaryButtonClass} onClick={archive}>
                  <Archive size={17} />
                  Arşivle
                </button>
              </div>
            </section>
            <OrderForm customers={customers} initial={order} submitLabel="Siparişi Güncelle" loading={saving} onSubmit={submit} />
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
