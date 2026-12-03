import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

export default function UserManager({ onError, onNotice }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.listUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      onError(e.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleDeleteUser(u) {
    if (!window.confirm(`Delete user "${u.name}" (${u.email})?`)) return;
    try {
      await api.deleteUser(u._id);
      onNotice("User deleted.");
      loadUsers();
    } catch (e) {
      onError(e.message || "Failed to delete user.");
    }
  }

  return (
    <section>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "12px",
        }}
      >
        <h2 style={{ margin: 0 }}>Registered Users ({users.length})</h2>
        <button type="button" className="btn small" onClick={loadUsers}>
          Refresh
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="empty">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan="4" className="empty">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span
                      className={`tag ${u.role === "admin" ? "ok" : "low"}`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="actions">
                    {u.role === "admin" ? (
                      <small style={{ color: "#71717a" }}>Admin</small>
                    ) : (
                      <button
                        type="button"
                        className="btn small danger"
                        onClick={() => handleDeleteUser(u)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
