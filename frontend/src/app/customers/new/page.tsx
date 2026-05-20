"use client";

import { AppShell } from "@/components/AppShell";
import { CustomerForm } from "@/components/CustomerForm";
import { ErrorBanner, LoadingState, PageHeader } from "@/components/Ui";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { api, ApiError } from "@/lib/api";
import type { CustomerRequest } from "@/types";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NewCustomerPage() {
  const authReady = useAuthGuard();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(request: CustomerRequest) {
    setLoading(true);
    setError(null);
    try {
      const customer = await api.customers.create(request);
      router.replace(`/customers/${customer.id}`);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Müşteri kaydedilemedi");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <PageHeader title="Yeni Müşteri" />
      <div className="grid gap-4">
        <ErrorBanner message={error} />
        {!authReady ? <LoadingState /> : <CustomerForm submitLabel="Müşteri Kaydet" loading={loading} onSubmit={submit} />}
      </div>
    </AppShell>
  );
}
