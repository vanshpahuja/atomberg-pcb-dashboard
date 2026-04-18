import { NextRequest } from "next/server";
import { getUser } from "@/lib/auth";
import { ok, unauthorized, options } from "@/lib/response";
export async function OPTIONS() { return options(); }
export async function GET(req: NextRequest) {
  const user = getUser(req);
  if (!user) return unauthorized();
  return ok({ user });
}