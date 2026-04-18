import { ok, options } from "@/lib/response";
export async function OPTIONS() { return options(); }
export async function POST() {
  const res = ok({ success: true });
  res.cookies.delete("token");
  return res;
}