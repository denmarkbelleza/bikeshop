import { useState } from "react";

export default function AdminLoginModal({ onSuccess, onCancel }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Maling email o password. Subukan ulit.");
        return;
      }

      if (data.user?.role !== "admin") {
        setError("Ang account na ito ay hindi admin.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onSuccess(data.user);
    } catch {
      setError("Hindi ma-reach ang server. Naka-run ba ang backend?");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.65)",
        display: "grid",
        placeItems: "center",
        padding: "16px",
        zIndex: 100,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          color: "#18181b",
          width: "100%",
          maxWidth: "360px",
          padding: "24px",
          borderRadius: "12px",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.25)",
        }}
      >
        <h2 style={{ margin: "0 0 8px", fontSize: "1.2rem" }}>Admin Access</h2>
        <p
          style={{ margin: "0 0 16px", fontSize: "0.88rem", color: "#52525b" }}
        >
          Ilagay ang admin email at password para buksan ang Inventory system.
        </p>

        <label style={{ display: "block", marginBottom: "12px" }}>
          <span
            style={{
              display: "block",
              fontSize: "0.85rem",
              fontWeight: 600,
              marginBottom: "6px",
            }}
          >
            Admin Email
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
            required
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "10px 12px",
              borderRadius: "6px",
              border: "1px solid #d4d4d8",
            }}
          />
        </label>

        <label style={{ display: "block", marginBottom: "14px" }}>
          <span
            style={{
              display: "block",
              fontSize: "0.85rem",
              fontWeight: 600,
              marginBottom: "6px",
            }}
          >
            Password
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "10px 12px",
              borderRadius: "6px",
              border: "1px solid #d4d4d8",
            }}
          />
        </label>

        {error && (
          <div
            style={{
              color: "#b91c1c",
              fontSize: "0.85rem",
              marginBottom: "14px",
            }}
          >
            {error}
          </div>
        )}

        <div
          style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}
        >
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            style={{
              padding: "8px 14px",
              borderRadius: "6px",
              border: "1px solid #d4d4d8",
              background: "#fff",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            style={{
              padding: "8px 14px",
              borderRadius: "6px",
              border: "none",
              background: "#18181b",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {submitting ? "Signing in..." : "Unlock Admin"}
          </button>
        </div>
      </form>
    </div>
  );
}
