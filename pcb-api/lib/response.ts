import { NextResponse } from "next/server";

const CORS = {
  "Access-Control-Allow-Origin":      process.env.FRONTEND_URL || "http://localhost:5173",
  "Access-Control-Allow-Methods":     "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":     "Content-Type, Authorization",
  "Access-Control-Allow-Credentials": "true",
};

export const ok = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: CORS });

export const err = (msg: string, status = 400) =>
  NextResponse.json({ error: msg }, { status, headers: CORS });

export const unauthorized = () =>
  NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: CORS });

export function options() {
  return new NextResponse(null, { status: 204, headers: CORS });
}