import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

function generateUuid() {
  return crypto.randomUUID();
}

async function uploadProductImage(file: File) {
  if (!supabaseAdmin) return null;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const path = `${generateUuid()}_${file.name.replace(/\s+/g, "-")}`;
  const { data, error } = await supabaseAdmin.storage
    .from("product-images")
    .upload(path, buffer, {
      contentType: file.type || "image/jpeg",
      upsert: false,
    });
  if (error) throw error;
  const { data: pub } = supabaseAdmin.storage.from("product-images").getPublicUrl(data.path);
  return pub.publicUrl;
}

function readFields(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "").trim() || null;
  const price = Number(formData.get("price")) || 0;
  const stock = Number(formData.get("stock")) || 0;
  const description = String(formData.get("description") ?? "").trim();
  const tag = String(formData.get("tag") ?? "").trim();
  const isActive = formData.get("is_active") === "true";
  return { name, slug, categoryId, price, stock, description, tag, isActive };
}

export async function POST(request: NextRequest) {
  if (!supabaseAdmin) {
    return NextResponse.json({ success: false, message: "Supabase admin belum dikonfigurasi." }, { status: 500 });
  }

  try {
    const formData = await request.formData();
    const fields = readFields(formData);
    if (!fields.name || !fields.slug || fields.price <= 0) {
      return NextResponse.json({ success: false, message: "Nama, slug, dan harga wajib diisi." }, { status: 400 });
    }

    const imageFile = formData.get("image");
    let imageUrl: string | null = null;
    if (imageFile instanceof File && imageFile.size > 0) {
      imageUrl = await uploadProductImage(imageFile);
    }

    const { data, error } = await supabaseAdmin
      .from("products")
      .insert({
        name: fields.name,
        slug: fields.slug,
        category_id: fields.categoryId,
        description: fields.description,
        price: fields.price,
        stock: fields.stock,
        image_url: imageUrl,
        tag: fields.tag,
        is_active: fields.isActive,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, product: data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Gagal menambahkan produk.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!supabaseAdmin) {
    return NextResponse.json({ success: false, message: "Supabase admin belum dikonfigurasi." }, { status: 500 });
  }

  try {
    const formData = await request.formData();
    const id = String(formData.get("id") ?? "").trim();
    const fields = readFields(formData);
    if (!id || !fields.name || !fields.slug || fields.price <= 0) {
      return NextResponse.json({ success: false, message: "Data produk tidak lengkap." }, { status: 400 });
    }

    const payload: Record<string, unknown> = {
      name: fields.name,
      slug: fields.slug,
      category_id: fields.categoryId,
      description: fields.description,
      price: fields.price,
      stock: fields.stock,
      tag: fields.tag,
      is_active: fields.isActive,
    };

    const imageFile = formData.get("image");
    if (imageFile instanceof File && imageFile.size > 0) {
      payload.image_url = await uploadProductImage(imageFile);
    }

    const { data, error } = await supabaseAdmin.from("products").update(payload).eq("id", id).select().single();
    if (error) throw error;
    return NextResponse.json({ success: true, product: data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui produk.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
