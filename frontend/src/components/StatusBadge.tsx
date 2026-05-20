import { orderStatusLabels, paymentStatusLabels } from "@/lib/labels";
import type { OrderStatus, PaymentStatus } from "@/types";

const orderStyles: Record<OrderStatus, string> = {
  NEW: "badge-blue",
  CONFIRMED: "badge-indigo",
  PREPARING: "badge-warning",
  READY_FOR_DELIVERY: "badge-success",
  SHIPPED: "badge-muted",
  DELIVERED: "badge-success",
  CANCELLED: "badge-danger",
};

const paymentStyles: Record<PaymentStatus, string> = {
  UNPAID: "badge-danger",
  PARTIALLY_PAID: "badge-warning",
  PAID: "badge-success",
  REFUNDED: "badge-muted",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`badge ${orderStyles[status]}`}>{orderStatusLabels[status]}</span>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <span className={`badge ${paymentStyles[status]}`}>{paymentStatusLabels[status]}</span>;
}
