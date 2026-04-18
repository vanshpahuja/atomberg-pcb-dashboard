import { NextRequest } from "next/server";
import pool from "@/lib/db";
import { getUser } from "@/lib/auth";
import { ok, err, unauthorized, options } from "@/lib/response";

export async function OPTIONS() { return options(); }
export async function GET(req: NextRequest) {
  if (!getUser(req)) return unauthorized();
  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, parseInt(sp.get("page")??"1"));
  const limit = Math.min(100, parseInt(sp.get("limit")??"20"));
  const offset = (page-1)*limit;
  const conds: string[] = [], vals: unknown[] = [];
  let i = 1;
  const s = sp.get("search"); if (s) { conds.push(`pcb_barcode ILIKE $${i}`); vals.push(`%${s}%`); i++; }
  const uid = sp.get("upload_id"); if (uid) { conds.push(`upload_id = $${i}`); vals.push(uid); i++; }
  const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
  try {
    const [rows, count] = await Promise.all([
      pool.query(`SELECT * FROM upload_barcodes ${where} ORDER BY created_at DESC LIMIT $${i} OFFSET $${i+1}`, [...vals, limit, offset]),
      pool.query(`SELECT COUNT(*) FROM upload_barcodes ${where}`, vals),
    ]);
    const total = parseInt(count.rows[0].count);
    return ok({ data: rows.rows, pagination: { page, limit, total, totalPages: Math.ceil(total/limit) } });
  } catch(e) { return err("Server error", 500); }
}