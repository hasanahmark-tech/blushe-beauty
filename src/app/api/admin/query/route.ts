import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Service role not configured" }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { table, action, select, filters, order, data, eq, limit: rowLimit, upsertOptions } = body as {
      table: string;
      action: "select" | "insert" | "update" | "upsert" | "delete";
      select?: string;
      filters?: { column: string; op: string; value: unknown }[];
      order?: { column: string; ascending?: boolean };
      data?: Record<string, unknown>;
      eq?: { column: string; value: unknown };
      limit?: number;
      upsertOptions?: Record<string, unknown>;
    };

    if (!table || !action) {
      return NextResponse.json({ error: "table and action required" }, { status: 400 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query: any = supabaseAdmin.from(table);

    if (action === "select") {
      query = query.select(select ?? "*");
      if (filters) {
        for (const f of filters) {
          query = query[f.op](f.column, f.value);
        }
      }
      if (order) {
        query = query.order(order.column, { ascending: order.ascending ?? false });
      }
      if (rowLimit) query = query.limit(rowLimit);
    } else if (action === "insert") {
      query = query.insert(data);
    } else if (action === "update") {
      query = query.update(data);
      if (eq) query = query.eq(eq.column, eq.value);
    } else if (action === "upsert") {
      query = query.upsert(data, upsertOptions);
    } else if (action === "delete") {
      query = query.delete();
      if (eq) query = query.eq(eq.column, eq.value);
    }

    const result = await query;
    return NextResponse.json({ data: result.data, error: result.error?.message ?? null });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
