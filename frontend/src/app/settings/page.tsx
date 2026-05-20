"use client";

import { AppShell } from "@/components/AppShell";
import { ErrorBanner, Field, inputClass, LoadingState, PageHeader, primaryButtonClass, RetryButton, textareaClass } from "@/components/Ui";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { api, ApiError } from "@/lib/api";
import type { Settings } from "@/types";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const authReady = useAuthGuard();
  const [form, setForm] = useState<Omit<Settings, "workspaceId">>({
    businessName: "",
    businessPhone: "",
    instagramUsername: "",
    defaultCity: "",
    defaultMessageSignature: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const settings = await api.settings.get();
      setForm({
        businessName: settings.businessName,
        businessPhone: settings.businessPhone ?? "",
        instagramUsername: settings.instagramUsername ?? "",
        defaultCity: settings.defaultCity ?? "",
        defaultMessageSignature: settings.defaultMessageSignature ?? "",
      });
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Ayarlar yüklenemedi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authReady) {
      void load();
    }
  }, [authReady]);

  function update<K extends keyof Omit<Settings, "workspaceId">>(key: K, value: Omit<Settings, "workspaceId">[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const settings = await api.settings.update(form);
      setForm({
        businessName: settings.businessName,
        businessPhone: settings.businessPhone ?? "",
        instagramUsername: settings.instagramUsername ?? "",
        defaultCity: settings.defaultCity ?? "",
        defaultMessageSignature: settings.defaultMessageSignature ?? "",
      });
      setSaved(true);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Ayarlar kaydedilemedi");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <PageHeader title="Ayarlar" />
      <div className="grid gap-4">
        <ErrorBanner message={error} />
        {error && !loading ? <RetryButton onClick={() => void load()} /> : null}
        {saved ? <div className="rounded-lg border border-[#b7e4c7] bg-[var(--success-soft)] p-3 text-sm font-medium text-[var(--success)]">Kaydedildi</div> : null}
        {loading ? (
          <LoadingState />
        ) : (
          <form onSubmit={submit} className="card-surface grid gap-4 rounded-lg p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="İşletme Adı">
                <input className={inputClass} value={form.businessName} onChange={(event) => update("businessName", event.target.value)} required />
              </Field>
              <Field label="Telefon">
                <input className={inputClass} value={form.businessPhone ?? ""} onChange={(event) => update("businessPhone", event.target.value)} />
              </Field>
              <Field label="Instagram">
                <input className={inputClass} value={form.instagramUsername ?? ""} onChange={(event) => update("instagramUsername", event.target.value)} />
              </Field>
              <Field label="Varsayılan Şehir">
                <input className={inputClass} value={form.defaultCity ?? ""} onChange={(event) => update("defaultCity", event.target.value)} />
              </Field>
            </div>
            <Field label="Varsayılan Mesaj İmzası">
              <textarea className={textareaClass} value={form.defaultMessageSignature ?? ""} onChange={(event) => update("defaultMessageSignature", event.target.value)} />
            </Field>
            <div>
              <button className={primaryButtonClass} type="submit" disabled={saving}>
                {saving ? "Kaydediliyor..." : "Ayarları Kaydet"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
