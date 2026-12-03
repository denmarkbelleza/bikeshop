import { useState } from "react";

export default function UserLoginModal({ onSuccess, onCancel }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "register") {
        const regRes = await fetch("http://localhost:5000/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const regData = await regRes.json();
        if (!regRes.ok) {
          setError(regData.message || "Hindi nagawa ang account.");
          return;
        }
      }

      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Invalid email or password.");
        return;
      }

      if (data.user?.role === "admin") {
        setError(
          "Admin account ito. Gumamit ng Admin Inventory para mag-login bilang admin.",
        );
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onSuccess(data.user);
    } catch {
      setError("Cannot reach server. Make sure the backend is running.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        display: "grid",
        placeItems: "center",
        padding: "16px",
        zIndex: 100,
      }}
    >
      <form
        className="modal"
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          color: "#18181b",
          width: "100%",
          maxWidth: "380px",
          padding: "24px",
          borderRadius: "12px",
        }}
      >
        <div style={{ display: "flex", gap: "8px", marginBottom: "14px" }}>
          <button
            type="button"
            className={mode === "login" ? "btn small primary" : "btn small"}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={mode === "register" ? "btn small primary" : "btn small"}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Create Account
          </button>
        </div>

        <h2 style={{ marginTop: 0 }}>
          {mode === "login" ? "User Login" : "Create User Account"}
        </h2>

        {error && (
          <div className="banner error" role="alert">
            {error}
          </div>
        )}

        {mode === "register" && (
          <label className="field">
            <span>Full Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
        )}

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={submitting}>
            {submitting
              ? mode === "login"
                ? "Logging in..."
                : "Creating..."
              : mode === "login"
                ? "Login"
                : "Create & Login"}
          </button>
        </div>
      </form>
    </div>
  );
}
