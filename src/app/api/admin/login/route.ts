import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@blushebeauty.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email dan password wajib diisi." },
        { status: 400 }
      );
    }

    let authSuccess = false;
    let adminEmail = email;
    let adminName = "Administrator";

    // 1. Coba login via Supabase Auth jika client tersedia
    if (supabaseServer) {
      try {
        const { data: authData, error: authError } =
          await supabaseServer.auth.signInWithPassword({
            email,
            password,
          });

        if (!authError && authData?.user) {
          // Verifikasi user tercatat di admin_profiles aktif (jika tabel ada)
          if (supabaseAdmin) {
            const { data: profile } = await supabaseAdmin
              .from("admin_profiles")
              .select("id, full_name, role, is_active")
              .eq("user_id", authData.user.id)
              .maybeSingle();

            if (profile && !profile.is_active) {
              return NextResponse.json(
                { success: false, message: "Akun administrator nonaktif." },
                { status: 403 }
              );
            }

            if (profile?.full_name) {
              adminName = profile.full_name;
            }
          }

          authSuccess = true;
          adminEmail = authData.user.email || email;
        }
      } catch {
        // Jika Supabase Auth gagal atau offline, lanjut fallback env
      }
    }

    // 2. Fallback kredensial env jika Supabase Auth belum/tidak cocok
    if (!authSuccess) {
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        authSuccess = true;
        adminEmail = ADMIN_EMAIL;
        adminName = "Admin";
      }
    }

    if (!authSuccess) {
      return NextResponse.json(
        { success: false, message: "Email atau password salah." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: "Login berhasil.",
      admin: { email: adminEmail, name: adminName },
    });

    response.cookies.set("blushe_admin_session", "true", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 jam
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server saat login." },
      { status: 500 }
    );
  }
}
