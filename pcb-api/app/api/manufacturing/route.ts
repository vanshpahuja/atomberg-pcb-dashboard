// Supports: ?search= ?status= ?model= ?month= ?date_from= ?date_to= ?page= ?limit=
import { NextRequest } from "next/server";
import pool from "@/lib/db";
import { getUser } from "@/lib/auth";
import { ok, err, unauthorized, options } from "@/lib/response";

export async function OPTIONS() { return options(); }
export async function GET(req: NextRequest) {
  if (!getUser(req)) return unauthorized();
  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, parseInt(sp.get("page")??"1"));
  const limit = Math.min(5000, parseInt(sp.get("limit")??"20"));
  const offset = (page-1)*limit;
  const conds: string[] = [], vals: unknown[] = [];
  let i = 1;
  const add = (cond: string, val: unknown) => { conds.push(cond); vals.push(val); i++; };
  const s = sp.get("search"); if (s) add(`(barcode ILIKE $${i} OR pcb_sr_no ILIKE $${i} OR part_code ILIKE $${i})`, `%${s}%`);
  const st = sp.get("status"); if (st) add(`status = $${i}`, st);
  const m = sp.get("model"); if (m) add(`model ILIKE $${i}`, `%${m}%`);
  const mo = sp.get("month"); if (mo) add(`month = $${i}`, mo);
  const df = sp.get("date_from"); if (df) add(`date >= $${i}`, df);
  const dt = sp.get("date_to"); if (dt) add(`date <= $${i}`, dt);
  const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
  try {
    const [rows, count] = await Promise.all([
      pool.query(`SELECT * FROM manufacturing_data ${where} ORDER BY created_at DESC LIMIT $${i} OFFSET $${i+1}`, [...vals, limit, offset]),
      pool.query(`SELECT COUNT(*) FROM manufacturing_data ${where}`, vals),
    ]);
     const total = parseInt(count.rows[0].count);
    return ok({ data: rows.rows, pagination: { page, limit, total, totalPages: Math.ceil(total/limit) } });
  } catch(e) { return err("Server error", 500); }
}