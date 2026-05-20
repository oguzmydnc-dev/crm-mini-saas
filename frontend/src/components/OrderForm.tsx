"use client";

import { deliveryMethodLabels, deliveryMethods, orderStatusLabels, orderStatuses, paymentStatusLabels, paymentStatuses } from "@/lib/labels";
import type { Customer, CustomerRequest, Order, OrderRequest } from "@/types";
import { Field, inputClass, primaryButtonClass, secondaryButtonClass, textareaClass } from "@/components/Ui";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";

type CustomerMode = "existing" | "inline";

export function OrderForm({
  customers,
  initial,
  initialCustomerId,
  submitLabel,
  loading,
  onSubmit,
}: {
  customers: Customer[];
  initial?: Order;
  initialCustomerId?: string;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (request: OrderRequest) => Promise<void>;
}) {
  const [customerMode, setCustomerMode] = useState<CustomerMode>("existing");
  const [customerId, setCustomerId] = useState(initial?.customerId ?? initialCustomerId ?? "");
  const [inlineCustomer, setInlineCustomer] = useState<CustomerRequest>({ fullName: "", phoneNumber: "", instagramUsername: "" });
  const [form, setForm] = useState<OrderRequest>({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    totalAmount: initial?.totalAmount ?? undefined,
    currency: initial?.currency ?? "TRY",
    status: initial?.status ?? "NEW",
    paymentStatus: initial?.paymentStatus ?? "UNPAID",
    paymentNote: initial?.paymentNote ?? "",
    deliveryMethod: initial?.deliveryMethod ?? "OTHER",
    deliveryAddress: initial?.deliveryAddress ?? "",
    deliveryNote: initial?.deliveryNote ?? "",
    internalNote: initial?.internalNote ?? "",
  });

  useEffect(() => {
    if (initialCustomerId && !initial) {
      setCustomerId(initialCustomerId);
    }
  }, [initialCustomerId, initial]);

  function update<K extends keyof OrderRequest>(key: K, value: OrderRequest[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateInline<K extends keyof CustomerRequest>(key: K, value: CustomerRequest[K]) {
    setInlineCustomer((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const request: OrderRequest = {
      ...form,
      totalAmount: form.totalAmount === undefined ? undefined : Number(form.totalAmount),
    };
    if (!initial) {
      if (customerMode === "inline") {
        request.inlineCustomer = inlineCustomer;
      } else {
        request.customerId = customerId;
      }
    }
    await onSubmit(request);
  }

  return (
    <form onSubmit={submit} className="card-surface grid gap-4 rounded-lg p-4">
      {!initial ? (
        <section className="grid gap-3">
          <div className="flex gap-2">
            <button type="button" className={customerMode === "existing" ? primaryButtonClass : secondaryButtonClass} onClick={() => setCustomerMode("existing")}>
              Kayıtlı Müşteri
            </button>
            <button type="button" className={customerMode === "inline" ? primaryButtonClass : secondaryButtonClass} onClick={() => setCustomerMode("inline")}>
              Yeni Müşteri
            </button>
          </div>
          {customerMode === "existing" ? (
            <Field label="Müşteri">
              <select className={inputClass} value={customerId} onChange={(event) => setCustomerId(event.target.value)} required>
                <option value="">Müşteri seçin</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.fullName}
                  </option>
                ))}
              </select>
            </Field>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Ad Soyad">
                <input className={inputClass} value={inlineCustomer.fullName} onChange={(event) => updateInline("fullName", event.target.value)} required />
              </Field>
              <Field label="Telefon">
                <input className={inputClass} value={inlineCustomer.phoneNumber ?? ""} onChange={(event) => updateInline("phoneNumber", event.target.value)} />
              </Field>
              <Field label="Instagram">
                <input className={inputClass} value={inlineCustomer.instagramUsername ?? ""} onChange={(event) => updateInline("instagramUsername", event.target.value)} />
              </Field>
            </div>
          )}
        </section>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sipariş Başlığı">
          <input className={inputClass} value={form.title} onChange={(event) => update("title", event.target.value)} required />
        </Field>
        <Field label="Tutar">
          <input
            className={inputClass}
            type="number"
            min="0"
            step="0.01"
            value={form.totalAmount ?? ""}
            onChange={(event) => update("totalAmount", event.target.value === "" ? undefined : Number(event.target.value))}
          />
        </Field>
        <Field label="Durum">
          <select className={inputClass} value={form.status} onChange={(event) => update("status", event.target.value as OrderRequest["status"])}>
            {orderStatuses.map((status) => (
              <option key={status} value={status}>
                {orderStatusLabels[status]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Ödeme Durumu">
          <select className={inputClass} value={form.paymentStatus} onChange={(event) => update("paymentStatus", event.target.value as OrderRequest["paymentStatus"])}>
            {paymentStatuses.map((status) => (
              <option key={status} value={status}>
                {paymentStatusLabels[status]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Teslimat Yöntemi">
          <select className={inputClass} value={form.deliveryMethod} onChange={(event) => update("deliveryMethod", event.target.value as OrderRequest["deliveryMethod"])}>
            {deliveryMethods.map((method) => (
              <option key={method} value={method}>
                {deliveryMethodLabels[method]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Para Birimi">
          <input className={inputClass} value={form.currency ?? "TRY"} onChange={(event) => update("currency", event.target.value)} maxLength={3} />
        </Field>
      </div>

      <Field label="Açıklama">
        <textarea className={textareaClass} value={form.description ?? ""} onChange={(event) => update("description", event.target.value)} />
      </Field>
      <Field label="Ödeme Notu">
        <textarea className={textareaClass} value={form.paymentNote ?? ""} onChange={(event) => update("paymentNote", event.target.value)} />
      </Field>
      <Field label="Teslimat Adresi">
        <textarea className={textareaClass} value={form.deliveryAddress ?? ""} onChange={(event) => update("deliveryAddress", event.target.value)} />
      </Field>
      <Field label="Teslimat Notu">
        <textarea className={textareaClass} value={form.deliveryNote ?? ""} onChange={(event) => update("deliveryNote", event.target.value)} />
      </Field>
      <Field label="İç Not">
        <textarea className={textareaClass} value={form.internalNote ?? ""} onChange={(event) => update("internalNote", event.target.value)} />
      </Field>

      <div>
        <button type="submit" className={primaryButtonClass} disabled={loading}>
          {loading ? "Kaydediliyor..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
