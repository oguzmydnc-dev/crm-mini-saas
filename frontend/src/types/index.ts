export type OrderStatus =
  | "NEW"
  | "CONFIRMED"
  | "PREPARING"
  | "READY_FOR_DELIVERY"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PARTIALLY_PAID" | "PAID" | "REFUNDED";

export type DeliveryMethod = "PICKUP" | "LOCAL_COURIER" | "CARGO" | "DIGITAL" | "OTHER";

export type TemplateCategory =
  | "ORDER_CONFIRMATION"
  | "PAYMENT_REMINDER"
  | "ORDER_READY"
  | "DELIVERY_UPDATE"
  | "THANK_YOU"
  | "CUSTOM";

export interface UserResponse {
  id: string;
  workspaceId: string;
  fullName: string;
  email: string;
  businessName: string;
}

export interface AuthResponse {
  token: string;
  user: UserResponse;
}

export interface CustomerSummary {
  id: string;
  fullName: string;
  phoneNumber?: string | null;
  instagramUsername?: string | null;
}

export interface Customer extends CustomerSummary {
  workspaceId: string;
  address?: string | null;
  city?: string | null;
  district?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null;
}

export interface CustomerDetail {
  customer: Customer;
  orders: Order[];
  whatsappUrl?: string | null;
}

export interface Order {
  id: string;
  workspaceId: string;
  customerId: string;
  customer: CustomerSummary;
  orderCode: string;
  title: string;
  description?: string | null;
  totalAmount?: number | null;
  currency: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentNote?: string | null;
  deliveryMethod: DeliveryMethod;
  deliveryAddress?: string | null;
  deliveryNote?: string | null;
  internalNote?: string | null;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null;
}

export interface OrderRequest {
  customerId?: string;
  inlineCustomer?: CustomerRequest;
  title: string;
  description?: string;
  totalAmount?: number;
  currency?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentNote?: string;
  deliveryMethod?: DeliveryMethod;
  deliveryAddress?: string;
  deliveryNote?: string;
  internalNote?: string;
}

export interface CustomerRequest {
  fullName: string;
  phoneNumber?: string;
  instagramUsername?: string;
  address?: string;
  city?: string;
  district?: string;
  notes?: string;
}

export interface Template {
  id: string;
  workspaceId: string;
  name: string;
  category: TemplateCategory;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  workspaceId: string;
  businessName: string;
  businessPhone?: string | null;
  instagramUsername?: string | null;
  defaultCity?: string | null;
  defaultMessageSignature?: string | null;
}

export interface DashboardSummary {
  totalCustomers: number;
  activeOrders: number;
  ordersWaitingForPayment: number;
  ordersReadyForDelivery: number;
  todaysOrderCount: number;
  recentlyUpdatedOrders: Order[];
}
