"use client";

import { ErrorBanner, Field, inputClass, primaryButtonClass } from "@/components/Ui";
import { ThemeToggle } from "@/components/ThemeToggle";
import { api, ApiError } from "@/lib/api";
import { clearSession, saveSession } from "@/lib/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("demo@shopreply.local");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (new URLSearchParams(window.location.search).get("reason") === "session-expired") {
      setError("Oturum süreniz doldu, lütfen tekrar giriş yapın.");
    }
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      clearSession();
      const response = await api.auth.login({ email, password });
      saveSession(response.token, response.user);
      router.replace("/dashboard");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Giriş yapılamadı");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <div className="fixed right-4 top-4">
        <ThemeToggle />
      </div>
      <form onSubmit={submit} className="card-surface grid w-full max-w-md gap-4 rounded-xl p-5">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold">ShopReply CRM</h1>
          <p className="text-sm text-[var(--muted)]">Hesabınıza giriş yapın</p>
        </div>
        <ErrorBanner message={error} />
        <Field label="Email">
          <input className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </Field>
        <Field label="Şifre">
          <input className={inputClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </Field>
        <button type="submit" className={primaryButtonClass} disabled={loading || !mounted}>
          {!mounted ? "Yükleniyor..." : loading ? "Giriş yapılıyor..." : "Giriş Yap"}
        </button>
        <Link className="focus-ring rounded-md text-center text-sm font-medium text-[var(--accent-strong)]" href="/register">
          Yeni hesap oluştur
        </Link>
      </form>
    </main>
  );
}
