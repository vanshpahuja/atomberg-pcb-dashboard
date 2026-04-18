import jwt from "jsonwebtoken";
const SECRET = process.env.JWT_SECRET!;

export interface TokenPayload { userId: string|number; username: string; role: string; }

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: "8h" });
}
export function verifyToken(token: string): TokenPayload|null {
  try { return jwt.verify(token, SECRET) as TokenPayload; } catch { return null; }
}
export function extractToken(req: Request): string|null {
  const auth = req.headers.get("authorization") ?? "";
  if (auth.startsWith("Bearer ")) return auth.slice(7);
  const cookie = req.headers.get("cookie") ?? "";
  const m = cookie.match(/(?:^|;\s*)token=([^;]+)/);
  return m ? m[1] : null;
}
export function getUser(req: Request) {
  const t = extractToken(req);
  return t ? verifyToken(t) : null;
}