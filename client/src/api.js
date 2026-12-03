// Small wrapper around fetch. Vite proxies /api to the Express server (see vite.config.js).
async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  const res = await fetch("/api" + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders,
      ...(options.headers || {}),
    },
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}

const send = (method, body) => ({ method, body: JSON.stringify(body) });

export const api = {
  listProducts: (params = {}) =>
    request("/products?" + new URLSearchParams(params)),
  createProduct: (body) => request("/products", send("POST", body)),
  updateProduct: (id, body) => request(`/products/${id}`, send("PUT", body)),
  deleteProduct: (id) => request(`/products/${id}`, { method: "DELETE" }),

  listCategories: () => request("/categories"),
  createCategory: (name) => request("/categories", send("POST", { name })),
  updateCategory: (id, name) =>
    request(`/categories/${id}`, send("PUT", { name })),
  deleteCategory: (id) => request(`/categories/${id}`, { method: "DELETE" }),

  getProfile: () => request("/auth/me"),
  updateProfile: (body) => request("/auth/me", send("PUT", body)),

  listUsers: () => request("/users"),
  deleteUser: (id) => request(`/users/${id}`, { method: "DELETE" }),
};
