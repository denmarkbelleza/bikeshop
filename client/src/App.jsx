import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import ProductForm from "./ProductForm";
import CategoryManager from "./CategoryManager";
import CustomerStorefront from "./CustomerStorefront";
import AdminLoginModal from "./AdminLoginModal";
import UserLoginModal from "./UserLoginModal";

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});
const LOW_STOCK = 3;

function stockStatus(stock) {
  if (stock === 0) return { label: "Out of stock", tone: "out" };
  if (stock <= LOW_STOCK) return { label: "Low stock", tone: "low" };
  return { label: "In stock", tone: "ok" };
}

export default function App() {
  const [mode, setMode] = useState("shop"); // 'shop' = customer view, 'admin' = inventory/categories
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [showUserLogin, setShowUserLogin] = useState(false);

  const [view, setView] = useState("inventory");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3000);
  };

  const loadCategories = useCallback(async () => {
    try {
      setCategories(await api.listCategories());
    } catch (e) {
      setError(e.message);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      const params = {};
      if (search.trim()) params.q = search.trim();
      if (categoryFilter) params.category = categoryFilter;
      setProducts(await api.listProducts(params));
      setError("");
    } catch (e) {
      setError(
        "Cannot reach the server. Is the API running? (" + e.message + ")",
      );
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    const t = setTimeout(loadProducts, 250);
    return () => clearTimeout(t);
  }, [loadProducts]);

  // Auto-refresh products when switching into Admin view so stock counts are always current
  useEffect(() => {
    if (mode === "admin") {
      loadProducts();
    }
  }, [mode, loadProducts]);

  function handleRequestAdmin() {
    if (isAdminUnlocked) {
      setMode("admin");
    } else {
      setShowAdminLogin(true);
    }
  }

  function handleAdminLoginSuccess() {
    setIsAdminUnlocked(true);
    setShowAdminLogin(false);
    setMode("admin");
    flash("Admin mode unlocked.");
  }

  function handleLockAdmin() {
    setIsAdminUnlocked(false);
    setMode("shop");
  }

  function handleUserLoginSuccess(user) {
    setCurrentUser(user);
    setShowUserLogin(false);
    flash(`Logged in as ${user.name}.`);
  }

  function handleUserLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setCurrentUser(null);
    flash("Logged out.");
  }

  async function handleSave(values) {
    if (editing && editing._id) {
      await api.updateProduct(editing._id, values);
      flash("Product updated.");
    } else {
      await api.createProduct(values);
      flash("Product added.");
    }
    setEditing(null);
    loadProducts();
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`))
      return;
    try {
      await api.deleteProduct(product._id);
      flash("Product deleted.");
      loadProducts();
    } catch (e) {
      setError(e.message);
    }
  }

  if (mode === "shop") {
    return (
      <>
        <div className="user-bar">
          {currentUser ? (
            <>
              <span>
                Signed in: <strong>{currentUser.name}</strong> (
                {currentUser.role})
              </span>
              <button className="btn small" onClick={handleUserLogout}>
                Logout
              </button>
            </>
          ) : (
            <button
              className="btn small"
              onClick={() => setShowUserLogin(true)}
            >
              User Login
            </button>
          )}
        </div>

        <CustomerStorefront
          onSwitchToAdmin={handleRequestAdmin}
          onOrderSuccess={loadProducts}
        />

        {showUserLogin && (
          <UserLoginModal
            onSuccess={handleUserLoginSuccess}
            onCancel={() => setShowUserLogin(false)}
          />
        )}

        {showAdminLogin && (
          <AdminLoginModal
            onSuccess={handleAdminLoginSuccess}
            onCancel={() => setShowAdminLogin(false)}
          />
        )}
      </>
    );
  }

  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const lowCount = products.filter((p) => p.stock <= LOW_STOCK).length;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <h1>Bike Shop Inventory</h1>
        </div>
        <nav className="tabs" aria-label="Sections">
          <button className="tab" onClick={() => setMode("shop")}>
            Customer View
          </button>
          <button
            className={view === "inventory" ? "tab active" : "tab"}
            onClick={() => setView("inventory")}
          >
            Inventory
          </button>
          <button
            className={view === "categories" ? "tab active" : "tab"}
            onClick={() => setView("categories")}
          >
            Categories
          </button>
          {currentUser && (
            <button className="tab" onClick={handleUserLogout}>
              Logout ({currentUser.name})
            </button>
          )}
          <button className="tab" onClick={handleLockAdmin}>
            Lock Admin
          </button>
        </nav>
      </header>

      <main>
        {error && (
          <div className="banner error" role="alert">
            {error}
            <button className="link" onClick={() => setError("")}>
              Dismiss
            </button>
          </div>
        )}
        {notice && (
          <div className="banner ok" role="status">
            {notice}
          </div>
        )}

        {view === "inventory" ? (
          <>
            <section className="toolbar">
              <label className="field grow">
                <span>Search</span>
                <input
                  type="search"
                  placeholder="Name or brand"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Category</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="btn primary"
                onClick={() => setEditing({})}
                disabled={categories.length === 0}
              >
                Add product
              </button>
            </section>

            {categories.length === 0 && !loading && (
              <p className="hint">
                Create at least one category first, then you can add products.
              </p>
            )}

            <p className="summary">
              {products.length} item{products.length === 1 ? "" : "s"} listed,{" "}
              {totalUnits} units on the shelf
              {lowCount > 0 && (
                <>
                  , <strong>{lowCount} need restocking</strong>
                </>
              )}
              .
            </p>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th className="num">Price</th>
                    <th className="num">Stock</th>
                    <th>Status</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan="6" className="empty">
                        Loading inventory...
                      </td>
                    </tr>
                  )}
                  {!loading && products.length === 0 && (
                    <tr>
                      <td colSpan="6" className="empty">
                        No products found. Add your first bike or part with the
                        Add product button.
                      </td>
                    </tr>
                  )}
                  {products.map((p) => {
                    const s = stockStatus(p.stock);
                    return (
                      <tr key={p._id}>
                        <td>
                          <div className="pname">{p.name}</div>
                          <div className="pmeta">
                            {[p.brand, p.description]
                              .filter(Boolean)
                              .join(" - ")}
                          </div>
                        </td>
                        <td>
                          {p.category ? p.category.name : "Uncategorized"}
                        </td>
                        <td className="num">{peso.format(p.price)}</td>
                        <td className="num">{p.stock}</td>
                        <td>
                          <span className={`tag ${s.tone}`}>{s.label}</span>
                        </td>
                        <td className="actions">
                          <button
                            className="btn small"
                            onClick={() => setEditing(p)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn small danger"
                            onClick={() => handleDelete(p)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <CategoryManager
            categories={categories}
            onChanged={() => {
              loadCategories();
              loadProducts();
            }}
            onError={setError}
            onNotice={flash}
          />
        )}
      </main>

      {editing && (
        <ProductForm
          product={editing}
          categories={categories}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}
    </div>
  );
}
