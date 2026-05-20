"use client";

import { AppShell } from "@/components/AppShell";
import { OrderForm } from "@/components/OrderForm";
import { ErrorBanner, LoadingState, PageHeader, RetryButton } from "@/components/Ui";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { api, ApiError } from "@/lib/api";
import type { Customer, OrderRequest } from "@/types";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function NewOrderPage() {
  const authReady = useAuthGuard();
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [initialCustomerId, setInitialCustomerId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setInitialCustomerId(new URLSearchParams(window.location.search).get("customerId") ?? "");
      setCustomers(await api.customers.list());
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Müşteriler yüklenemedi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authReady) {
      void load();
    }
  }, [authReady]);

  async function submit(request: OrderRequest) {
    setSaving(true);
    setError(null);
    try {
      const order = await api.orders.create(request);
      router.replace(`/orders/${order.id}`);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Sipariş kaydedilemedi");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <PageHeader title="Yeni Sipariş" />
      <div className="grid gap-4">
        <ErrorBanner message={error} />
        {error && !loading ? <RetryButton onClick={() => void load()} /> : null}
        {loading ? <LoadingState /> : <OrderForm customers={customers} initialCustomerId={initialCustomerId} submitLabel="Sipariş Kaydet" loading={saving} onSubmit={submit} />}
      </div>
    </AppShell>
  );
}
