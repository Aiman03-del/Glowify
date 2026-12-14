export type OrderItem = {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  options?: Record<string, string>;
  image?: string;
};

export type OrderStatus = "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled";

export type Order = {
  id: string;
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  promoCode?: string;
  customer: { name: string; email: string; phone: string; city: string; area: string; address: string; note?: string };
  deliveryMethod: string;
  paymentMethod: string;
  paymentNote?: string;
  status: OrderStatus;
};

const KEY = "glowify-orders";

export function loadOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as Order[];
  } catch {
    return [];
  }
}

export function saveOrder(order: Order): void {
  const orders = loadOrders();
  orders.unshift(order);
  localStorage.setItem(KEY, JSON.stringify(orders));
}

export function updateOrderStatus(id: string, status: OrderStatus): Order[] {
  const orders = loadOrders().map((o) => (o.id === id ? { ...o, status } : o));
  localStorage.setItem(KEY, JSON.stringify(orders));
  return orders;
}

export function findOrder(id: string): Order | undefined {
  return loadOrders().find((o) => o.id.toLowerCase() === id.trim().toLowerCase());
}

export function makeOrderId(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `GLW-${stamp}${rand}`;
}
