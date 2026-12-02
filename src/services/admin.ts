import { supabaseAdmin } from "@/lib/supabase/admin";
import { formatPrice } from "@/lib/catalog";

type CategoryJoin = { name: string } | { name: string }[] | null;
type CustomerJoin = { full_name: string | null; phone: string | null; address?: string | null } | { full_name: string | null; phone: string | null; address?: string | null }[] | null;
type PaymentJoin = { status: string | null } | { status: string | null }[] | null;
type PaymentMethodJoin = { name: string | null } | { name: string | null }[] | null;

function first<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

// ============================
// PRODUCTS
// ============================
type ProductDbRow = {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number | null;
  is_active: boolean;
  tag: string | null;
  description: string | null;
  categories: CategoryJoin;
};

export async function getProducts() {
  if (!supabaseAdmin) return [];
  const { data, error } = await supabaseAdmin
    .from("products")
    .select("*, categories(name)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as ProductDbRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: first(row.categories)?.name ?? "Beauty",
    price: row.price,
    stock: row.stock ?? 0,
    is_active: row.is_active,
    tag: row.tag ?? "",
    description: row.description ?? "",
  }));
}

export async function deleteProduct(id: string) {
  if (!supabaseAdmin) return;
  const { error } = await supabaseAdmin.from("products").delete().eq("id", id);
  if (error) throw error;
}

// ============================
// CATEGORIES
// ============================
type CategoryDbRow = { id: string; name: string; slug: string; is_active: boolean };

export async function getCategories() {
  if (!supabaseAdmin) return [];
  const { data, error } = await supabaseAdmin
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as unknown as CategoryDbRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    isActive: row.is_active,
  }));
}

export async function addCategory(name: string) {
  if (!supabaseAdmin) return;
  const slug = name.trim().toLowerCase().replace(/\s+/g, "-");
  const { error } = await supabaseAdmin.from("categories").insert({ name: name.trim(), slug });
  if (error) throw error;
}

export async function toggleCategoryActive(id: string, isActive: boolean) {
  if (!supabaseAdmin) return;
  const { error } = await supabaseAdmin.from("categories").update({ is_active: isActive }).eq("id", id);
  if (error) throw error;
}

export async function deleteCategory(id: string) {
  if (!supabaseAdmin) return;
  const { error } = await supabaseAdmin.from("categories").delete().eq("id", id);
  if (error) throw error;
}

// ============================
// ORDERS
// ============================
type OrderDbRow = {
  id: string;
  order_number: string | null;
  total: number | null;
  status: string | null;
  created_at: string;
  customers: CustomerJoin;
  payments: PaymentJoin;
};

export async function getOrders() {
  if (!supabaseAdmin) return [];
  const { data, error } = await supabaseAdmin
    .from("orders")
    .select("*, customers(full_name, phone), payments(status)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as OrderDbRow[]).map((row) => ({
    id: row.order_number ?? row.id,
    customer: first(row.customers)?.full_name ?? "Guest",
    phone: first(row.customers)?.phone ?? "-",
    total: formatPrice(row.total ?? 0),
    paymentStatus: first(row.payments)?.status ?? "Pending",
    orderStatus: row.status ?? "Pending",
    date: new Date(row.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
  }));
}

// ============================
// PAYMENTS
// ============================
type PaymentDbRow = {
  id: string;
  order_id: string;
  amount: number | null;
  status: string | null;
  proof_url: string | null;
  created_at: string;
  orders: { order_number: string | null; customers: CustomerJoin } | { order_number: string | null; customers: CustomerJoin }[] | null;
  payment_methods: PaymentMethodJoin;
};

export async function getPayments() {
  if (!supabaseAdmin) return [];
  const { data, error } = await supabaseAdmin
    .from("payments")
    .select("*, orders(order_number, customers(full_name)), payment_methods(name)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as PaymentDbRow[]).map((row) => {
    const order = first(row.orders);
    return {
      id: row.id,
      orderId: order?.order_number ?? row.order_id,
      customer: first(order?.customers)?.full_name ?? "Guest",
      method: first(row.payment_methods)?.name ?? "-",
      amount: formatPrice(row.amount ?? 0),
      status: row.status ?? "Pending",
      proofUrl: row.proof_url,
      date: new Date(row.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
    };
  });
}

export async function updatePaymentStatus(id: string, status: "verified" | "rejected") {
  if (!supabaseAdmin) return;
  const { error } = await supabaseAdmin.from("payments").update({ status }).eq("id", id);
  if (error) throw error;
}

// ============================
// SHIPMENTS
// ============================
type ShipmentDbRow = {
  id: string;
  order_id: string;
  courier: string | null;
  tracking_number: string | null;
  status: string | null;
  orders: { order_number: string | null; shipping_address: string | null; customers: CustomerJoin } | { order_number: string | null; shipping_address: string | null; customers: CustomerJoin }[] | null;
};

export async function getShipments() {
  if (!supabaseAdmin) return [];
  const { data, error } = await supabaseAdmin
    .from("shipments")
    .select("*, orders(order_number, customers(full_name, address), shipping_address)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as ShipmentDbRow[]).map((row) => {
    const order = first(row.orders);
    return {
      id: row.id,
      orderId: order?.order_number ?? row.order_id,
      customer: first(order?.customers)?.full_name ?? "Guest",
      address: order?.shipping_address ?? "-",
      courier: row.courier ?? "-",
      trackingNumber: row.tracking_number ?? "Belum tersedia",
      status: row.status ?? "Pending",
    };
  });
}

export async function updateShipment(orderId: string, trackingNumber: string) {
  if (!supabaseAdmin) return;
  const { data: order } = await supabaseAdmin
    .from("orders")
    .select("id")
    .eq("order_number", orderId)
    .single();
  if (!order?.id) throw new Error("Order tidak ditemukan");
  const { error } = await supabaseAdmin
    .from("shipments")
    .update({ tracking_number: trackingNumber, status: "shipped", shipped_at: new Date().toISOString() })
    .eq("order_id", order.id);
  if (error) throw error;
}

// ============================
// CUSTOMERS
// ============================
type CustomerDbRow = {
  full_name: string | null;
  phone: string | null;
  orders: { id: string; total: number | null }[] | null;
};

export async function getCustomers() {
  if (!supabaseAdmin) return [];
  const { data, error } = await supabaseAdmin
    .from("customers")
    .select("*, orders(id, total)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as CustomerDbRow[]).map((row) => {
    const orders = row.orders ?? [];
    const totalSpent = orders.reduce((acc, order) => acc + (order.total ?? 0), 0);
    return {
      name: row.full_name ?? "Guest",
      phone: row.phone ?? "-",
      orders: orders.length,
      total: formatPrice(totalSpent),
    };
  });
}

// ============================
// STORE SETTINGS
// ============================
export async function getStoreSettings() {
  if (!supabaseAdmin) return [];
  const { data, error } = await supabaseAdmin.from("store_settings").select("*").order("key", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function updateStoreSetting(key: string, value: string) {
  if (!supabaseAdmin) return;
  const { error } = await supabaseAdmin.from("store_settings").update({ value }).eq("key", key);
  if (error) throw error;
}
