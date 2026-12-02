type Filter = { column: string; op: string; value: unknown };

interface QueryResult {
  data: any;
  error: { message: string } | null;
}

async function adminQuery(body: Record<string, unknown>): Promise<QueryResult> {
  const res = await fetch("/api/admin/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  return {
    data: json.data,
    error: json.error ? { message: String(json.error) } : null,
  };
}

export function adminFrom(table: string) {
  return {
    select(columns: string) {
      const state: {
        filters: Filter[];
        orderCol?: string;
        orderAsc?: boolean;
        rowLimit?: number;
      } = { filters: [] };

      const chain = {
        eq(column: string, value: unknown) {
          state.filters.push({ column, op: "eq", value });
          return chain;
        },
        neq(column: string, value: unknown) {
          state.filters.push({ column, op: "neq", value });
          return chain;
        },
        order(column: string, opts?: { ascending?: boolean }) {
          state.orderCol = column;
          state.orderAsc = opts?.ascending ?? true;
          return chain;
        },
        limit(n: number) {
          state.rowLimit = n;
          return chain;
        },
        single() {
          state.rowLimit = 1;
          return chain._exec();
        },
        async _exec(): Promise<QueryResult> {
          return adminQuery({
            table,
            action: "select",
            select: columns,
            filters: state.filters.length ? state.filters : undefined,
            order: state.orderCol ? { column: state.orderCol, ascending: state.orderAsc } : undefined,
            limit: state.rowLimit,
          });
        },
        then(resolve: (v: QueryResult) => void, reject?: (e: unknown) => void) {
          return chain._exec().then(resolve, reject);
        },
      };
      return chain;
    },

    async insert(data: Record<string, unknown>): Promise<QueryResult> {
      return adminQuery({ table, action: "insert", data });
    },

    async upsert(data: Record<string, unknown>, opts?: Record<string, unknown>): Promise<QueryResult> {
      return adminQuery({ table, action: "upsert", data, upsertOptions: opts });
    },

    update(data: Record<string, unknown>) {
      const state: { eqCol?: string; eqVal?: unknown } = {};
      const chain = {
        eq(column: string, value: unknown) {
          state.eqCol = column;
          state.eqVal = value;
          return chain;
        },
        async _exec(): Promise<QueryResult> {
          return adminQuery({
            table,
            action: "update",
            data,
            eq: state.eqCol ? { column: state.eqCol, value: state.eqVal } : undefined,
          });
        },
        then(resolve: (v: QueryResult) => void, reject?: (e: unknown) => void) {
          return chain._exec().then(resolve, reject);
        },
      };
      return chain;
    },

    delete() {
      const state: { eqCol?: string; eqVal?: unknown } = {};
      const chain = {
        eq(column: string, value: unknown) {
          state.eqCol = column;
          state.eqVal = value;
          return chain;
        },
        async _exec(): Promise<QueryResult> {
          return adminQuery({
            table,
            action: "delete",
            eq: state.eqCol ? { column: state.eqCol, value: state.eqVal } : undefined,
          });
        },
        then(resolve: (v: QueryResult) => void, reject?: (e: unknown) => void) {
          return chain._exec().then(resolve, reject);
        },
      };
      return chain;
    },
  };
}

export const adminClient = {
  from(table: string) {
    return adminFrom(table);
  },
};
