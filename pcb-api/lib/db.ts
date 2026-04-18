import { Pool } from "pg";
const BASE_URL = "http://localhost:4000/api";

const getToken = () => localStorage.getItem("token");

async function apiFetch(endpoint: string) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { "Authorization": `Bearer ${token}` },
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
    return null;
  }

  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function getAllManufacturingData() {
  const json = await apiFetch("/manufacturing?limit=5000&page=1");
  return json?.data ?? [];
}

// ... rest of your compute functions stay the same


const g = globalThis as any;
const pool = g._pgPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
  max: 10,
});
if (process.env.NODE_ENV !== "production") g._pgPool = pool;
export default pool;