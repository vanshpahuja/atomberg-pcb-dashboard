import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";
import { signToken } from "@/lib/auth";
import { ok, err, options } from "@/lib/response";

export async function OPTIONS() { return options(); }

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  if (!username || !password) return err("username and password required", 400);

  const result = await pool.query(
    "SELECT id, name, email, password_hash, role FROM users WHERE name = $1 LIMIT 1",
    [username]
  );
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return err("Invalid credentials", 401);

  const token = signToken({ userId: user.id, username: user.name, role: user.role });
  const res = ok({ token, user: { id: user.id, username: user.name, role: user.role } });
  res.cookies.set("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  return res;
}