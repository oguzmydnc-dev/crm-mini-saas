"use client";

import { AppShell } from "@/components/AppShell";
import { EmptyState, ErrorBanner, inputClass, LoadingState, PageHeader, RetryButton, secondaryButtonClass } from "@/components/Ui";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { api, ApiError } from "@/lib/api";
import type { Customer } from "@/types";
import { MessageCircle } from "lucide-react";
import Link from "next/link";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";

export default function CustomersPage() {
  const authReady = useAuthGuard();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(nextSearch = search) {
    setLoading(true);
    setError(null);
    try {
      setCustomers(await api.customers.list({ search: nextSearch }));
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Müşteriler yüklenemedi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authReady) {
      void load("");
    }
  }, [authReady]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void load(search);
  }

  return (
    <AppShell>
      <PageHeader title="Müşteriler" actionHref="/customers/new" actionLabel="Yeni Müşteri" />
      <div className="grid gap-4">
        <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
          <input
            className={inputClass}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Ad, telefon veya Instagram"
          />
          <button className={secondaryButtonClass} type="submit">
            Ara
          </button>
        </form>
        <ErrorBanner message={error} />
        {error && !loading ? <RetryButton onClick={() => void load(search)} /> : null}
        {loading ? <LoadingState /> : null}
        {!loading && !error && customers.length === 0 ? <EmptyState title="Henüz müşteri yok" /> : null}
        {!loading && customers.length > 0 ? (
          <div className="overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--panel)] shadow-sm">
            {customers.map((customer) => (
              <Link
                key={customer.id}
                href={`/customers/${customer.id}`}
                className="focus-ring grid gap-3 border-b border-[var(--line)] p-4 last:border-b-0 hover:bg-[var(--hover)] sm:grid-cols-[1fr_auto] sm:items-center"
              >
                <div className="min-w-0">
                  <div className="font-semibold">{customer.fullName}</div>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-[var(--muted)]">
                    <span>{customer.phoneNumber || "Telefon yok"}</span>
                    {customer.instagramUsername ? <span>@{customer.instagramUsername}</span> : null}
                    {customer.city ? <span>{customer.city}</span> : null}
                  </div>
                </div>
                {customer.phoneNumber ? (
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-strong)]">
                    <MessageCircle size={16} />
                    WhatsApp
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
