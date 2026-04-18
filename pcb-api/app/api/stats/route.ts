import { NextRequest } from "next/server";
import pool from "@/lib/db";
import { getUser } from "@/lib/auth";
import { ok, err, unauthorized, options } from "@/lib/response";

export async function OPTIONS() { return options(); }
export async function GET(req: NextRequest) {
  if (!getUser(req)) return unauthorized();
  try {
    const [mfg, bc, status] = await Promise.all([
      pool.query(`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE DATE(created_at)=CURRENT_DATE) AS today, COUNT(*) FILTER (WHERE created_at >= NOW()-INTERVAL '7 days') AS this_week FROM manufacturing_data`),
      pool.query("SELECT COUNT(*) AS total FROM upload_barcodes"),
      pool.query("SELECT status, COUNT(*) AS count FROM manufacturing_data WHERE status IS NOT NULL AND status<>'' GROUP BY status ORDER BY count DESC LIMIT 10"),
    ]);
    return ok({
      manufacturing: { total: +mfg.rows[0].total, today: +mfg.rows[0].today, thisWeek: +mfg.rows[0].this_week },
      barcodes: { total: +bc.rows[0].total },
      statusBreakdown: status.rows.map((r: { status: any; count: string | number; })=>({ status: r.status, count: +r.count })),
    });
  } catch(e) { return err("Server error", 500); }
}