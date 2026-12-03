import { useState } from "react";
import { api } from "./api";

export default function UserProfileModal({ user, onUpdated, onCancel }) {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = { name: name.trim(), email: email.trim() };
      if (password.trim()) {
        payload.password = password;
      }

      const res = await api.updateProfile(payload);
      const updatedUser = res.user || { ...user, ...payload };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      onUpdated(updatedUser);
    } catch (err) {
      setError(err.message || "Hindi na-update ang profile.");
      setSaving(false);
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
        <h2 style={{ marginTop: 0 }}>Edit Profile</h2>

        {error && (
          <div className="banner error" role="alert">
            {error}
          </div>
        )}

        <label className="field">
          <span>Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>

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
          <span>New Password (optional)</span>
          <input
            type="password"
            placeholder="Iwanang blangko kung hindi papalitan"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? "Updating..." : "Update Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
