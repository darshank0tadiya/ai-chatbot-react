import React, { useEffect, useState } from "react";
import { authFetch } from "../api";
import { useAuth } from "../AuthContext";

export default function AdminUsers() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUsers() {
      try {
        const res = await authFetch(`/api/auth/users`);
        if (!res.ok) throw new Error("Unable to load users");
        setUsers(await res.json());
      } catch (err) {
        setError(err.message);
      }
    }
    if (user?.role === "ADMIN") {
      loadUsers();
    }
  }, [user]);

  if (user?.role !== "ADMIN") {
    return (
      <div className="page-content">
        <div className="card">
          <h3>Unauthorized</h3>
          <p>You do not have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="topbar">
        <div>
          <div className="topbar-title">User Management</div>
          <div className="topbar-subtitle">Manage login access and roles for your BotFlow team.</div>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card">
        <table className="table-full">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {users.map((item) => (
              <tr key={item.id}>
                <td>{item.name || "—"}</td>
                <td>{item.email}</td>
                <td>{item.role}</td>
                <td>{new Date(item.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <p style={{ padding: 20 }}>No users found yet.</p>}
      </div>
    </div>
  );
}
