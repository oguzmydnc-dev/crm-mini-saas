"use client";

import { AppShell } from "@/components/AppShell";
import { CustomerForm } from "@/components/CustomerForm";
import { PaymentStatusBadge, OrderStatusBadge } from "@/components/StatusBadge";
import { EmptyState, ErrorBanner, LoadingState, PageHeader, RetryButton, secondaryButtonClass } from "@/components/Ui";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { api, ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { CustomerDetail, CustomerRequest } from "@/types";
import { Archive, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CustomerDetailPage() {
  const authReady = useAuthGuard();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [detail, setDetail] = useState<CustomerDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setDetail(await api.customers.get(params.id));
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Müşteri yüklenemedi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authReady) {
      void load();
    }
  }, [authReady, params.id]);

  async function submit(request: CustomerRequest) {
    setSaving(true);
    setError(null);
    try {
      await api.customers.update(params.id, request);
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Müşteri güncellenemedi");
    } finally {
      setSaving(false);
    }
  }

  async function archive() {
    setError(null);
    try {
      await api.customers.archive(params.id);
      router.replace("/customers");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Müşteri arşivlenemedi");
    }
  }

  return (
    <AppShell>
      <PageHeader title="Müşteri Detayı" />
      <div className="grid gap-4">
        <ErrorBanner message={error} />
        {error && !loading ? <RetryButton onClick={() => void load()} /> : null}
        {loading ? <LoadingState /> : null}
        {!loading && detail ? (
          <>
            <section className="card-surface flex flex-col gap-3 rounded-lg p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xl font-semibold">{detail.customer.fullName}</div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-[var(--muted)]">
                  <span>{detail.customer.phoneNumber || "Telefon yok"}</span>
                  {detail.customer.instagramUsername ? <span>@{detail.customer.instagramUsername}</span> : null}
                  {detail.customer.city ? <span>{detail.customer.city}</span> : null}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {detail.whatsappUrl ? (
                  <a className={secondaryButtonClass} href={detail.whatsappUrl} target="_blank" rel="noreferrer">
                    <MessageCircle size={17} />
                    WhatsApp
                  </a>
                ) : null}
                <button type="button" className={secondaryButtonClass} onClick={archive}>
                  <Archive size={17} />
                  Arşivle
                </button>
              </div>
            </section>

            <CustomerForm initial={detail.customer} submitLabel="Müşteriyi Güncelle" loading={saving} onSubmit={submit} />

            <section className="grid gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Siparişler</h2>
                <Link className="text-sm font-semibold text-[var(--accent-strong)]" href={`/orders/new?customerId=${detail.customer.id}`}>
                  Yeni Sipariş
                </Link>
              </div>
              {detail.orders.length === 0 ? (
                <EmptyState title="Bu müşteri için sipariş yok" />
              ) : (
                <div className="overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--panel)] shadow-sm">
                  {detail.orders.map((order) => (
                    <Link
                      key={order.id}
                      href={`/orders/${order.id}`}
                      className="focus-ring grid gap-2 border-b border-[var(--line)] p-4 last:border-b-0 hover:bg-[var(--hover)] sm:grid-cols-[1fr_auto] sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{order.orderCode}</span>
                          <OrderStatusBadge status={order.status} />
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </div>
                        <div className="mt-1 text-sm text-[var(--muted)]">{order.title}</div>
                      </div>
                      <div className="text-sm font-semibold">{formatMoney(order.totalAmount, order.currency)}</div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
