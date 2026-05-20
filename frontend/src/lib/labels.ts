import type { DeliveryMethod, OrderStatus, PaymentStatus, TemplateCategory } from "@/types";

export const orderStatusLabels: Record<OrderStatus, string> = {
  NEW: "Yeni",
  CONFIRMED: "Onaylandı",
  PREPARING: "Hazırlanıyor",
  READY_FOR_DELIVERY: "Teslimata Hazır",
  SHIPPED: "Kargoda",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal",
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  UNPAID: "Ödeme Bekliyor",
  PARTIALLY_PAID: "Kısmen Ödendi",
  PAID: "Ödendi",
  REFUNDED: "İade",
};

export const deliveryMethodLabels: Record<DeliveryMethod, string> = {
  PICKUP: "Elden Teslim",
  LOCAL_COURIER: "Kurye",
  CARGO: "Kargo",
  DIGITAL: "Dijital",
  OTHER: "Diğer",
};

export const templateCategoryLabels: Record<TemplateCategory, string> = {
  ORDER_CONFIRMATION: "Sipariş Onayı",
  PAYMENT_REMINDER: "Ödeme Hatırlatma",
  ORDER_READY: "Sipariş Hazır",
  DELIVERY_UPDATE: "Teslimat Bilgisi",
  THANK_YOU: "Teşekkür",
  CUSTOM: "Özel",
};

export const orderStatuses = Object.keys(orderStatusLabels) as OrderStatus[];
export const paymentStatuses = Object.keys(paymentStatusLabels) as PaymentStatus[];
export const deliveryMethods = Object.keys(deliveryMethodLabels) as DeliveryMethod[];
export const templateCategories = Object.keys(templateCategoryLabels) as TemplateCategory[];
