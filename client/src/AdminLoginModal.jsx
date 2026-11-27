import { useState } from "react";

const EXPECTED_PASSCODE = import.meta.env.VITE_ADMIN_PASSCODE || "admin123";

export default function AdminLoginModal({ onSuccess, onCancel }) {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (passcode === EXPECTED_PASSCODE) {
      setError("");
      onSuccess();
    } else {
      setError("Maling admin passcode. Subukan ulit.");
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
          Ilagay ang admin passcode para buksan ang Inventory system.
        </p>

        <label style={{ display: "block", marginBottom: "14px" }}>
          <span
            style={{
              display: "block",
              fontSize: "0.85rem",
              fontWeight: 600,
              marginBottom: "6px",
            }}
          >
            Passcode
          </span>
          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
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
            Unlock Admin
          </button>
        </div>
      </form>
    </div>
  );
}
