"use client";

import { Field, inputClass, primaryButtonClass, textareaClass } from "@/components/Ui";
import type { Customer, CustomerRequest } from "@/types";
import type { FormEvent } from "react";
import { useState } from "react";

export function CustomerForm({
  initial,
  submitLabel,
  loading,
  onSubmit,
}: {
  initial?: Partial<Customer>;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (request: CustomerRequest) => Promise<void>;
}) {
  const [form, setForm] = useState<CustomerRequest>({
    fullName: initial?.fullName ?? "",
    phoneNumber: initial?.phoneNumber ?? "",
    instagramUsername: initial?.instagramUsername ?? "",
    address: initial?.address ?? "",
    city: initial?.city ?? "",
    district: initial?.district ?? "",
    notes: initial?.notes ?? "",
  });

  function update(key: keyof CustomerRequest, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(form);
  }

  return (
    <form onSubmit={submit} className="card-surface grid gap-4 rounded-lg p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ad Soyad">
          <input className={inputClass} value={form.fullName} onChange={(event) => update("fullName", event.target.value)} required />
        </Field>
        <Field label="Telefon">
          <input className={inputClass} value={form.phoneNumber ?? ""} onChange={(event) => update("phoneNumber", event.target.value)} />
        </Field>
        <Field label="Instagram">
          <input className={inputClass} value={form.instagramUsername ?? ""} onChange={(event) => update("instagramUsername", event.target.value)} />
        </Field>
        <Field label="Şehir">
          <input className={inputClass} value={form.city ?? ""} onChange={(event) => update("city", event.target.value)} />
        </Field>
        <Field label="İlçe">
          <input className={inputClass} value={form.district ?? ""} onChange={(event) => update("district", event.target.value)} />
        </Field>
      </div>
      <Field label="Adres">
        <textarea className={textareaClass} value={form.address ?? ""} onChange={(event) => update("address", event.target.value)} />
      </Field>
      <Field label="Notlar">
        <textarea className={textareaClass} value={form.notes ?? ""} onChange={(event) => update("notes", event.target.value)} />
      </Field>
      <div>
        <button type="submit" className={primaryButtonClass} disabled={loading}>
          {loading ? "Kaydediliyor..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
