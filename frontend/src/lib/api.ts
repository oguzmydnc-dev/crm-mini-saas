import { clearSession, getToken } from "@/lib/auth";
import type {
  AuthResponse,
  Customer,
  CustomerDetail,
  CustomerRequest,
  DashboardSummary,
  Order,
  OrderRequest,
  OrderStatus,
  PaymentStatus,
  Settings,
  Template,
  TemplateCategory,
  UserResponse,
} from "@/types";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "http://localhost:8080").replace(/\/+$/, "");
const SESSION_EXPIRED_MESSAGE = "Oturum süreniz doldu, lütfen tekrar giriş yapın.";
const FORBIDDEN_MESSAGE = "Bu işlem için yetkiniz yok.";
const UNEXPECTED_ERROR_MESSAGE = "Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.";
const REQUEST_TIMEOUT_MS = 15000;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
  }
}

type ApiRequestInit = RequestInit & {
  auth?: boolean;
  redirectOnUnauthorized?: boolean;
};

async function request<T>(path: string, options: ApiRequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const shouldSendAuth = options.auth !== false;
  const { auth: _auth, redirectOnUnauthorized = true, signal, ...fetchOptions } = options;

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (shouldSendAuth) {
    const token = getToken();
    if (!token) {
      handleUnauthorized(redirectOnUnauthorized);
      throw new ApiError(SESSION_EXPIRED_MESSAGE, 401, "UNAUTHORIZED");
    }
    headers.set("Authorization", `Bearer ${token}`);
  } else {
    headers.delete("Authorization");
  }

  const controller = new AbortController();
  const timeoutId: ReturnType<typeof setTimeout> = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  if (signal) {
    signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      cache: "no-store",
      headers,
      signal: controller.signal,
    });
  } catch (caught) {
    if (process.env.NODE_ENV === "development") {
      console.error(`API request failed: ${fetchOptions.method ?? "GET"} ${API_BASE_URL}${path}`, caught);
    }
    const aborted = caught instanceof DOMException && caught.name === "AbortError";
    throw new ApiError(
      aborted ? "İstek zaman aşımına uğradı. Lütfen tekrar deneyin." : "Sunucuya ulaşılamadı. Lütfen tekrar deneyin.",
      0,
      aborted ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let message = "İşlem tamamlanamadı";
    let code: string | undefined;
    try {
      const error = (await response.json()) as { message?: string; code?: string };
      message = error.message ?? message;
      code = error.code;
    } catch {
      // Keep the default message for empty error bodies.
    }

    if (process.env.NODE_ENV === "development") {
      console.error(`API response failed: ${fetchOptions.method ?? "GET"} ${API_BASE_URL}${path}`, {
        status: response.status,
        code,
        message,
      });
    }

    if (response.status === 401) {
      if (shouldSendAuth) {
        handleUnauthorized(redirectOnUnauthorized);
        throw new ApiError(SESSION_EXPIRED_MESSAGE, response.status, code ?? "UNAUTHORIZED");
      }
      throw new ApiError(message, response.status, code ?? "UNAUTHORIZED");
    }
    if (response.status === 403) {
      throw new ApiError(FORBIDDEN_MESSAGE, response.status, code ?? "FORBIDDEN");
    }
    if (response.status >= 500) {
      throw new ApiError(UNEXPECTED_ERROR_MESSAGE, response.status, code);
    }
    throw new ApiError(message, response.status, code);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function handleUnauthorized(redirectOnUnauthorized: boolean) {
  clearSession();
  redirectToLogin(redirectOnUnauthorized);
}

function redirectToLogin(redirectOnUnauthorized: boolean) {
  if (redirectOnUnauthorized && typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
    window.location.replace("/login?reason=session-expired");
  }
}

function query(params: Record<string, string | boolean | undefined>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  });
  const value = search.toString();
  return value ? `?${value}` : "";
}

export const api = {
  auth: {
    register: (body: { fullName: string; businessName: string; email: string; password: string }) =>
      request<AuthResponse>("/api/auth/register", {
        method: "POST",
        auth: false,
        redirectOnUnauthorized: false,
        body: JSON.stringify(body),
      }),
    login: (body: { email: string; password: string }) =>
      request<AuthResponse>("/api/auth/login", {
        method: "POST",
        auth: false,
        redirectOnUnauthorized: false,
        body: JSON.stringify(body),
      }),
    me: () => request<UserResponse>("/api/auth/me"),
  },
  dashboard: {
    summary: () => request<DashboardSummary>("/api/dashboard/summary"),
  },
  customers: {
    list: (params: { search?: string; archived?: boolean } = {}) =>
      request<Customer[]>(`/api/customers${query({ search: params.search, archived: params.archived ?? false })}`),
    create: (body: CustomerRequest) =>
      request<Customer>("/api/customers", { method: "POST", body: JSON.stringify(body) }),
    get: (id: string) => request<CustomerDetail>(`/api/customers/${id}`),
    update: (id: string, body: CustomerRequest) =>
      request<Customer>(`/api/customers/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    archive: (id: string) => request<Customer>(`/api/customers/${id}/archive`, { method: "POST" }),
  },
  orders: {
    list: (params: { search?: string; status?: OrderStatus | ""; paymentStatus?: PaymentStatus | ""; archived?: boolean } = {}) =>
      request<Order[]>(
        `/api/orders${query({
          search: params.search,
          status: params.status || undefined,
          paymentStatus: params.paymentStatus || undefined,
          archived: params.archived ?? false,
        })}`,
      ),
    create: (body: OrderRequest) =>
      request<Order>("/api/orders", { method: "POST", body: JSON.stringify(body) }),
    get: (id: string) => request<Order>(`/api/orders/${id}`),
    update: (id: string, body: OrderRequest) =>
      request<Order>(`/api/orders/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    archive: (id: string) => request<Order>(`/api/orders/${id}/archive`, { method: "POST" }),
    updateStatus: (id: string, status: OrderStatus) =>
      request<Order>(`/api/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    updatePaymentStatus: (id: string, paymentStatus: PaymentStatus, paymentNote?: string) =>
      request<Order>(`/api/orders/${id}/payment-status`, {
        method: "PATCH",
        body: JSON.stringify({ paymentStatus, paymentNote }),
      }),
  },
  templates: {
    list: () => request<Template[]>("/api/templates"),
    create: (body: { name: string; category: TemplateCategory; body: string }) =>
      request<Template>("/api/templates", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: { name: string; category: TemplateCategory; body: string }) =>
      request<Template>(`/api/templates/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    delete: (id: string) => request<void>(`/api/templates/${id}`, { method: "DELETE" }),
    render: (id: string, body: { customerId?: string; orderId?: string }) =>
      request<{ renderedMessage: string; whatsappUrl?: string | null }>(`/api/templates/${id}/render`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  settings: {
    get: () => request<Settings>("/api/settings"),
    update: (body: Omit<Settings, "workspaceId">) =>
      request<Settings>("/api/settings", { method: "PUT", body: JSON.stringify(body) }),
  },
};
