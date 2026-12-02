import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { orderSchema } from "@/lib/validations";
// Using built-in crypto for UUID generation
function generateUuid() {
  return crypto.randomUUID();
}

// Helper: upload file buffer to Supabase Storage (payment-proofs bucket)
async function uploadProof(fileData: string, fileName: string) {
  if (!supabaseAdmin) return null;
  const mimeMatch = fileData.match(/^data:(.*?);base64,/);
  const mimeType = mimeMatch ? mimeMatch[1] : "application/octet-stream";
  const base64 = fileData.replace(/^data:.*;base64,/, "");
  const buffer = Buffer.from(base64, "base64");
  const { data, error } = await supabaseAdmin.storage
    .from("payment-proofs")
    .upload(`${generateUuid()}_${fileName}`, buffer, {
      contentType: mimeType,
      upsert: false,
    });
  if (error) throw error;
  return data?.path ?? null;
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const result = orderSchema.safeParse(payload);
    if (!result.success) {
      return NextResponse.json(
        { success: false, message: "Data checkout tidak valid.", errors: result.error.format() },
        { status: 400 }
      );
    }
    const { customer, shippingMethod, paymentProof, items } = result.data;

    // Insert atau upsert customer (jika email ada)
    let customerId: string | null = null;
    if (supabaseAdmin) {
      const { data: existing, error: existingError } = await supabaseAdmin
        .from("customers")
        .select("id")
        .eq("email", customer.email ?? "")
        .maybeSingle();
      if (existingError) throw existingError;
      if (existing?.id) {
        customerId = existing.id;
        await supabaseAdmin
          .from("customers")
          .update({
            full_name: customer.fullName,
            phone: customer.whatsapp,
            address: customer.address,
          })
          .eq("id", customerId);
      } else {
        const { data: newCust, error: newError } = await supabaseAdmin
          .from("customers")
          .insert({
            full_name: customer.fullName,
            phone: customer.whatsapp,
            email: customer.email,
            address: customer.address,
          })
          .select("id")
          .single();
        if (newError) throw newError;
        customerId = newCust?.id ?? null;
      }
    }

    // Buat order
    const orderNumber = `BB${Date.now().toString().slice(-8)}`;
    const orderPayload: Record<string, unknown> = {
      order_number: orderNumber,
      customer_id: customerId,
      status: "pending",
      total: 0, // akan diupdate setelah item dan shipping
      payment_status: "pending",
      shipping_address: `${customer.address}, ${customer.district}, ${customer.city}, ${customer.province}, ${customer.postalCode}`,
      notes: customer.notes ?? null,
    };

    if (!supabaseAdmin) {
      return NextResponse.json({ success: false, message: "Database belum terhubung." }, { status: 500 });
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert(orderPayload)
      .select("id")
      .single();
    if (orderError) throw orderError;
    const orderId = order.id;

    // Insert items & hitung subtotal
    let subtotal = 0;
    for (const item of items) {
      await supabaseAdmin.from("order_items").insert({
        order_id: orderId,
        product_id: item.productId,
        quantity: item.quantity,
        price: item.price,
      });
      subtotal += item.subtotal;
    }

    // Upload bukti pembayaran bila ada (base64 string)
    let proofPath: string | null = null;
    if (paymentProof?.file && paymentProof?.fileName) {
      proofPath = await uploadProof(paymentProof.file, paymentProof.fileName);
    }

    // Insert payment record
    await supabaseAdmin.from("payments").insert({
      order_id: orderId,
      payment_method_id: null, // optional, could map later
      amount: subtotal + shippingMethod.shippingCost,
      proof_url: proofPath,
      status: "submitted",
    });

    await supabaseAdmin.from("shipments").insert({
      order_id: orderId,
      courier: `${shippingMethod.courier} ${shippingMethod.service}`,
      status: "pending",
      notes: shippingMethod.estimatedDelivery,
    });

    // Update order total. Ongkir disimpan di catatan karena kolom shipping_cost belum ada di schema.
    const shippingNote = `Ongkir ${shippingMethod.courier} ${shippingMethod.service}: ${shippingMethod.shippingCost}. Estimasi ${shippingMethod.estimatedDelivery}.`;
    await supabaseAdmin
      .from("orders")
      .update({
        total: subtotal + shippingMethod.shippingCost,
        payment_status: "submitted",
        payment_proof_url: proofPath,
        status: "pending",
        notes: [customer.notes, shippingNote].filter(Boolean).join(" | "),
      })
      .eq("id", orderId);

    return NextResponse.json({ success: true, orderNumber, total: subtotal + shippingMethod.shippingCost });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Server error";
    console.error(message);
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
