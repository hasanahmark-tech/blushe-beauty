import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

function first<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export async function POST(request: NextRequest) {
  if (!supabaseAdmin) {
    return NextResponse.json({ success: false, message: "Database belum terhubung." }, { status: 500 });
  }

  try {
    const { orderNumber, whatsapp } = await request.json();
    const cleanOrder = String(orderNumber ?? "").trim();
    const cleanPhone = String(whatsapp ?? "").replace(/\D/g, "");

    if (!cleanOrder || cleanPhone.length < 10) {
      return NextResponse.json({ success: false, message: "Nomor pesanan dan WhatsApp wajib diisi." }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("orders")
      .select("order_number, total, status, payment_status, customers(full_name, phone), order_items(quantity, products(name)), shipments(courier, tracking_number, status)")
      .eq("order_number", cleanOrder)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return NextResponse.json({ success: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const row = data as {
      order_number: string;
      total: number | null;
      status: string | null;
      payment_status: string | null;
      customers: { full_name: string | null; phone: string | null } | { full_name: string | null; phone: string | null }[] | null;
      order_items: { quantity: number; products: { name: string } | { name: string }[] | null }[] | null;
      shipments: { courier: string | null; tracking_number: string | null; status: string | null } | { courier: string | null; tracking_number: string | null; status: string | null }[] | null;
    };

    const customer = first(row.customers);
    const storedPhone = (customer?.phone ?? "").replace(/\D/g, "");
    if (!storedPhone || storedPhone !== cleanPhone) {
      return NextResponse.json({ success: false, message: "Nomor WhatsApp tidak cocok dengan pesanan." }, { status: 403 });
    }

    const shipment = first(row.shipments);
    const items = (row.order_items ?? []).map((item) => ({
      name: first(item.products)?.name ?? "Produk",
      quantity: item.quantity,
    }));

    return NextResponse.json({
      success: true,
      result: {
        orderNumber: row.order_number,
        items,
        total: row.total ?? 0,
        paymentStatus: row.payment_status ?? "pending",
        orderStatus: row.status ?? "pending",
        courier: shipment?.courier ?? "Belum dipilih",
        trackingNumber: shipment?.tracking_number ?? "Belum tersedia",
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Gagal melacak pesanan.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
