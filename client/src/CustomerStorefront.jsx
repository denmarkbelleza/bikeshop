import React, { useCallback, useEffect, useState } from "react";

function getCategoryName(category) {
  if (!category) return "General";
  if (typeof category === "object") return category.name || "General";
  return String(category);
}

export default function CustomerStorefront({
  currentUser,
  onOpenProfile,
  onSwitchToAdmin,
  onOrderSuccess,
}) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  const loadProducts = useCallback(async () => {
    try {
      setLoadError("");
      const res = await fetch("http://localhost:5000/api/products");
      if (!res.ok) throw new Error("Hindi ma-load ang products mula sa API.");
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.products || [];
      setProducts(list);
    } catch (err) {
      setProducts([]);
      setLoadError(
        err.message ||
          "Hindi ma-connect sa backend API (http://localhost:5000). Siguraduhing tumatakbo ang server.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const categories = [
    "All",
    ...new Set(
      products.map((p) => getCategoryName(p.category)).filter(Boolean),
    ),
  ];

  const filteredProducts = products.filter((item) => {
    const itemCatName = getCategoryName(item.category);
    const matchesCategory =
      selectedCategory === "All" || itemCatName === selectedCategory;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.name?.toLowerCase().includes(query) ||
      item.brand?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query) ||
      itemCatName.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  function addToCart(product) {
    if (Number(product.stock) <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        const nextQty = Math.min(existing.qty + 1, Number(product.stock));
        return prev.map((i) =>
          i._id === product._id ? { ...i, qty: nextQty } : i,
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }

  function updateQty(id, delta) {
    setCart((prev) =>
      prev
        .map((item) =>
          item._id === id ? { ...item, qty: item.qty + delta } : item,
        )
        .filter((item) => item.qty > 0),
    );
  }

  async function handlePlaceOrder() {
    if (cart.length === 0 || placingOrder) return;

    try {
      setPlacingOrder(true);
      const payload = {
        items: cart.map((item) => ({
          productId: item._id,
          qty: item.qty,
        })),
      };

      const res = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Hindi natuloy ang order.");
        return;
      }

      alert("Order placed! Nabawasan na ang stock sa database.");
      setCart([]);
      setCartOpen(false);
      await loadProducts();
      if (typeof onOrderSuccess === "function") {
        await onOrderSuccess();
      }
    } catch (err) {
      alert("Error sa pag-place ng order: " + err.message);
    } finally {
      setPlacingOrder(false);
    }
  }

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.qty,
    0,
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f6f8",
        color: "#18181b",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Top Navbar */}
      <header
        style={{
          background: "#18181b",
          color: "#fff",
          padding: "16px 28px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "3px solid #facc15",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "1.25rem" }}>
            Bike Shop Storefront
          </h1>
          <small style={{ color: "#d4d4d8" }}>
            Bikes, Parts, Helmets & Accessories
          </small>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {currentUser && currentUser.role === "customer" && onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              style={{
                background: "#27272a",
                color: "#fff",
                border: "1px solid #52525b",
                padding: "8px 12px",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Edit Profile
            </button>
          )}

          <button
            type="button"
            onClick={() => setCartOpen((prev) => !prev)}
            style={{
              background: "#facc15",
              color: "#18181b",
              border: "none",
              padding: "8px 14px",
              borderRadius: "6px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Cart ({totalItems})
          </button>

          {onSwitchToAdmin && (
            <button
              type="button"
              onClick={onSwitchToAdmin}
              style={{
                background: "transparent",
                color: "#e4e4e7",
                border: "1px solid #52525b",
                padding: "8px 12px",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Admin Inventory
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: "1120px", margin: "0 auto", padding: "24px" }}>
        {loadError && (
          <div
            role="alert"
            style={{
              background: "#fef2f2",
              color: "#991b1b",
              border: "1px solid #fecaca",
              padding: "12px 16px",
              borderRadius: "8px",
              marginBottom: "18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={loadProducts}
              style={{
                background: "#991b1b",
                color: "#fff",
                border: "none",
                padding: "6px 12px",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            justifyContent: "space-between",
            marginBottom: "24px",
            background: "#fff",
            padding: "16px",
            borderRadius: "10px",
            border: "1px solid #e4e4e7",
          }}
        >
          <input
            type="text"
            placeholder="Search bike, part, or brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: "1 1 260px",
              padding: "10px 12px",
              borderRadius: "6px",
              border: "1px solid #d4d4d8",
            }}
          />

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: "8px 14px",
                  borderRadius: "6px",
                  border: "1px solid #d4d4d8",
                  background: selectedCategory === cat ? "#18181b" : "#fff",
                  color: selectedCategory === cat ? "#fff" : "#18181b",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <p>Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p>
            {loadError
              ? "Walang maipakitang produkto dahil hindi ma-reach ang API."
              : "Walang nahanap na produkto para sa filter mo."}
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: "18px",
            }}
          >
            {filteredProducts.map((product) => {
              const available = Number(product.stock) > 0;
              const categoryName = getCategoryName(product.category);
              return (
                <div
                  key={product._id}
                  style={{
                    background: "#fff",
                    border: "1px solid #e4e4e7",
                    borderRadius: "10px",
                    padding: "18px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}
                >
                  <div>
                    {product.imageUrl && (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        style={{
                          width: "100%",
                          height: "150px",
                          objectFit: "cover",
                          borderRadius: "8px",
                          marginBottom: "10px",
                          background: "#f4f4f5",
                        }}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}

                    <span
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        background: "#f4f4f5",
                        padding: "4px 8px",
                        borderRadius: "4px",
                      }}
                    >
                      {categoryName}
                    </span>

                    <h3 style={{ margin: "10px 0 4px", fontSize: "1.05rem" }}>
                      {product.name}
                    </h3>
                    {product.brand && (
                      <div
                        style={{
                          fontSize: "0.85rem",
                          color: "#71717a",
                          marginBottom: "8px",
                        }}
                      >
                        {product.brand}
                      </div>
                    )}
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.9rem",
                        color: "#3f3f46",
                      }}
                    >
                      {product.description}
                    </p>
                  </div>

                  <div
                    style={{
                      borderTop: "1px solid #f4f4f5",
                      paddingTop: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "10px",
                      }}
                    >
                      <strong style={{ fontSize: "1.1rem" }}>
                        ₱
                        {Number(product.price || 0).toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                        })}
                      </strong>
                      <span
                        style={{
                          fontSize: "0.8rem",
                          color: available ? "#15803d" : "#b91c1c",
                          fontWeight: 600,
                        }}
                      >
                        {available ? "Available" : "Out of stock"}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={!available}
                      onClick={() => addToCart(product)}
                      style={{
                        width: "100%",
                        padding: "10px",
                        borderRadius: "6px",
                        border: "none",
                        background: available ? "#18181b" : "#d4d4d8",
                        color: available ? "#fff" : "#71717a",
                        fontWeight: 600,
                        cursor: available ? "pointer" : "not-allowed",
                      }}
                    >
                      {available ? "Add to Cart" : "Out of Stock"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Simple Cart Panel */}
      {cartOpen && (
        <aside
          style={{
            position: "fixed",
            top: 0,
            right: 0,
            width: "340px",
            maxWidth: "100vw",
            height: "100vh",
            background: "#fff",
            boxShadow: "-4px 0 20px rgba(0,0,0,0.12)",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            zIndex: 50,
          }}
        >
          <div style={{ overflowY: "auto" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "1.1rem" }}>Your Cart</h2>
              <button type="button" onClick={() => setCartOpen(false)}>
                Close
              </button>
            </div>

            {cart.length === 0 ? (
              <p style={{ color: "#71717a" }}>Walang laman ang cart mo.</p>
            ) : (
              cart.map((item) => (
                <div
                  key={item._id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 0",
                    borderBottom: "1px solid #f4f4f5",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <small style={{ color: "#71717a" }}>
                      ₱
                      {(Number(item.price || 0) * item.qty).toLocaleString(
                        "en-PH",
                      )}
                    </small>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "6px",
                      alignItems: "center",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => updateQty(item._id, -1)}
                    >
                      -
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item._id, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={{ borderTop: "1px solid #e4e4e7", paddingTop: "14px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 700,
                marginBottom: "12px",
              }}
            >
              <span>Subtotal</span>
              <span>
                ₱
                {subtotal.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <button
              type="button"
              disabled={cart.length === 0 || placingOrder}
              onClick={handlePlaceOrder}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "6px",
                border: "none",
                background: "#facc15",
                color: "#18181b",
                fontWeight: 700,
                cursor:
                  cart.length === 0 || placingOrder ? "not-allowed" : "pointer",
              }}
            >
              {placingOrder ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
