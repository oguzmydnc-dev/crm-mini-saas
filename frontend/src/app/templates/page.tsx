"use client";

import { AppShell } from "@/components/AppShell";
import { ErrorBanner, Field, inputClass, LoadingState, PageHeader, primaryButtonClass, RetryButton, secondaryButtonClass, textareaClass } from "@/components/Ui";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { api, ApiError } from "@/lib/api";
import { templateCategories, templateCategoryLabels } from "@/lib/labels";
import type { Customer, Order, Template, TemplateCategory } from "@/types";
import { Copy, ExternalLink, Pencil, Trash2 } from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";

export default function TemplatesPage() {
  const authReady = useAuthGuard();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", category: "CUSTOM" as TemplateCategory, body: "" });
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [renderedMessage, setRenderedMessage] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [nextTemplates, nextCustomers, nextOrders] = await Promise.all([api.templates.list(), api.customers.list(), api.orders.list()]);
      setTemplates(nextTemplates);
      setCustomers(nextCustomers);
      setOrders(nextOrders);
      setSelectedTemplateId((current) => current || nextTemplates[0]?.id || "");
      const orderIdFromUrl = new URLSearchParams(window.location.search).get("orderId") ?? "";
      setSelectedOrderId((current) => current || orderIdFromUrl);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Şablonlar yüklenemedi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authReady) {
      void load();
    }
  }, [authReady]);

  function edit(template: Template) {
    setEditingId(template.id);
    setForm({ name: template.name, category: template.category, body: template.body });
  }

  function resetForm() {
    setEditingId(null);
    setForm({ name: "", category: "CUSTOM", body: "" });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await api.templates.update(editingId, form);
      } else {
        await api.templates.create(form);
      }
      resetForm();
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Şablon kaydedilemedi");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.templates.delete(id);
      if (selectedTemplateId === id) {
        setSelectedTemplateId("");
      }
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Şablon silinemedi");
    }
  }

  async function renderTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCopied(false);
    setError(null);
    try {
      const response = await api.templates.render(selectedTemplateId, {
        orderId: selectedOrderId || undefined,
        customerId: selectedOrderId ? undefined : selectedCustomerId || undefined,
      });
      setRenderedMessage(response.renderedMessage);
      setWhatsappUrl(response.whatsappUrl ?? null);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Mesaj oluşturulamadı");
    }
  }

  async function copyMessage() {
    await navigator.clipboard.writeText(renderedMessage);
    setCopied(true);
  }

  return (
    <AppShell>
      <PageHeader title="WhatsApp Şablonları" />
      <div className="grid gap-5">
        <ErrorBanner message={error} />
        {error && !loading ? <RetryButton onClick={() => void load()} /> : null}
        {loading ? <LoadingState /> : null}

        {!loading ? (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
            <section className="grid gap-4">
              <form onSubmit={save} className="card-surface grid gap-4 rounded-lg p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Şablon Adı">
                    <input className={inputClass} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
                  </Field>
                  <Field label="Kategori">
                    <select className={inputClass} value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value as TemplateCategory }))}>
                      {templateCategories.map((category) => (
                        <option key={category} value={category}>
                          {templateCategoryLabels[category]}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <Field label="Mesaj">
                  <textarea className={textareaClass} value={form.body} onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))} required />
                </Field>
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className={primaryButtonClass} disabled={saving}>
                    {saving ? "Kaydediliyor..." : editingId ? "Şablonu Güncelle" : "Şablon Kaydet"}
                  </button>
                  {editingId ? (
                    <button type="button" className={secondaryButtonClass} onClick={resetForm}>
                      Vazgeç
                    </button>
                  ) : null}
                </div>
              </form>

              <div className="overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--panel)] shadow-sm">
                {templates.map((template) => (
                  <div key={template.id} className="grid gap-3 border-b border-[var(--line)] p-4 last:border-b-0 md:grid-cols-[1fr_auto] md:items-center">
                    <div>
                      <div className="font-semibold">{template.name}</div>
                      <div className="mt-1 text-sm text-[var(--muted)]">{templateCategoryLabels[template.category]}</div>
                      <div className="mt-2 line-clamp-2 text-sm">{template.body}</div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className={secondaryButtonClass} onClick={() => edit(template)}>
                        <Pencil size={16} />
                        Düzenle
                      </button>
                      <button type="button" className={secondaryButtonClass} onClick={() => void remove(template.id)}>
                        <Trash2 size={16} />
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card-surface grid content-start gap-4 rounded-lg p-4">
              <h2 className="text-lg font-semibold">WhatsApp Mesajı Oluştur</h2>
              <form onSubmit={renderTemplate} className="grid gap-4">
                <Field label="Şablon">
                  <select className={inputClass} value={selectedTemplateId} onChange={(event) => setSelectedTemplateId(event.target.value)} required>
                    {templates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Sipariş">
                  <select className={inputClass} value={selectedOrderId} onChange={(event) => setSelectedOrderId(event.target.value)}>
                    <option value="">Sipariş seçilmedi</option>
                    {orders.map((order) => (
                      <option key={order.id} value={order.id}>
                        {order.orderCode} · {order.customer.fullName}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Müşteri">
                  <select className={inputClass} value={selectedCustomerId} onChange={(event) => setSelectedCustomerId(event.target.value)} disabled={Boolean(selectedOrderId)}>
                    <option value="">Müşteri seçilmedi</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.fullName}
                      </option>
                    ))}
                  </select>
                </Field>
                <button className={primaryButtonClass} type="submit">
                  WhatsApp Mesajı Oluştur
                </button>
              </form>

              {renderedMessage ? (
                <div className="grid gap-3">
                  <textarea className={textareaClass} value={renderedMessage} onChange={(event) => setRenderedMessage(event.target.value)} />
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={secondaryButtonClass} onClick={() => void copyMessage()}>
                      <Copy size={16} />
                      {copied ? "Kopyalandı" : "Kopyala"}
                    </button>
                    {whatsappUrl ? (
                      <a className={primaryButtonClass} href={whatsappUrl} target="_blank" rel="noreferrer">
                        <ExternalLink size={16} />
                        WhatsApp’ta Aç
                      </a>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </section>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
