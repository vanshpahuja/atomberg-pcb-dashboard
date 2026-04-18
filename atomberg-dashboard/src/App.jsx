// App.jsx — Root entry point
import { useState, useEffect } from "react";
import { C } from "./utils/theme";
import Navbar         from "./components/Navbar";
import Footer         from "./components/Footer";
import { LoadingScreen } from "./components/ui";
import OverviewPage   from "./pages/OverviewPage";
import LotAnalysisPage from "./pages/LotAnalysisPage";
import DefectsPage    from "./pages/DefectsPage";
import ComponentsPage from "./pages/ComponentsPage";

// ─── Login Page ───────────────────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  async function handleLogin() {
    if (!username || !password) return setError("Please enter username and password");
    setLoading(true);
    setError("");
    try {
      const res  = await fetch("http://localhost:4000/api/auth/login", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      localStorage.setItem("token", data.token);
      localStorage.setItem("user",  JSON.stringify(data.user));
      onLogin(data.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: "100vh", background: C.bg, display: "flex",
      alignItems: "center", justifyContent: "center", fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      <div style={{
        background: C.card ?? "#1a1a2e", padding: "40px 36px", borderRadius: 16,
        width: 340, boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
      }}>
        <h2 style={{ color: C.text, marginBottom: 8, fontSize: 22, fontWeight: 700 }}>Atomberg Dashboard</h2>
        <p  style={{ color: C.muted, marginBottom: 28, fontSize: 13 }}>Sign in to continue</p>

        {error && (
          <p style={{ color: C.scrap, fontSize: 13, marginBottom: 16,
            background: "rgba(255,80,80,0.1)", padding: "8px 12px", borderRadius: 8 }}>
            {error}
          </p>
        )}

        <input
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleLogin()}
          style={inputStyle(C)}
        />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleLogin()}
          style={{ ...inputStyle(C), marginBottom: 24 }}
        />

        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width: "100%", padding: "12px", borderRadius: 10, border: "none",
            background: C.ok ?? "#22c55e", color: "#fff", fontWeight: 700,
            fontSize: 15, cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </div>
    </div>
  );
}

function inputStyle(C) {
  return {
    width: "100%", padding: "11px 14px", borderRadius: 10, marginBottom: 14,
    border: `1px solid ${C.border ?? "#333"}`, background: C.bg ?? "#0f0f1a",
    color: C.text, fontSize: 14, outline: "none", boxSizing: "border-box",
  };
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading,   setLoading]   = useState(true);
  const [user,      setUser]      = useState(null);
    const [summary,   setSummary]   = useState(null);  // 

  useEffect(() => {
    // Check if already logged in
    const token     = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (token && savedUser) setUser(JSON.parse(savedUser));
    const timer = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <LoadingScreen />;

  // Not logged in → show login
  if (!user) return <LoginPage onLogin={setUser} />;

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: C.bg,
      fontFamily: "'Inter', 'DM Sans', system-ui, sans-serif",
      color: C.text,
    }}>
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} user={user} onLogout={handleLogout} />

      <main style={{ maxWidth: 1380, margin: "0 auto", padding: "28px 20px" }}>
        {activeTab === "overview"   && <OverviewPage   />}
        {activeTab === "lots"       && <LotAnalysisPage />}
        {activeTab === "defects"    && <DefectsPage    />}
        {activeTab === "components" && <ComponentsPage />}
      </main>

      <Footer summary={summary} />
    </div>
  );
}