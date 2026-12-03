import { useEffect, useState } from "react";

export default function ProductForm({ product, categories, onSave, onCancel }) {
  const isEdit = Boolean(product._id);
  const [values, setValues] = useState({
    name: product.name || "",
    brand: product.brand || "",
    imageUrl: product.imageUrl || "",
    category: product.category?._id || product.category || "",
    price: product.price ?? "",
    stock: product.stock ?? "",
    description: product.description || "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!values.name.trim()) return setError("Product name is required.");
    if (!values.category) return setError("Please choose a category.");
    if (values.price === "" || Number(values.price) < 0)
      return setError("Enter a price of 0 or more.");
    if (
      values.stock === "" ||
      !Number.isInteger(Number(values.stock)) ||
      Number(values.stock) < 0
    ) {
      return setError("Stock must be a whole number, 0 or more.");
    }
    setSaving(true);
    try {
      await onSave({
        ...values,
        imageUrl: values.imageUrl.trim(),
        price: Number(values.price),
        stock: Number(values.stock),
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div
      className="overlay"
      onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
    >
      <form
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-title"
        onSubmit={submit}
        noValidate
      >
        <h2 id="form-title">{isEdit ? "Edit product" : "Add product"}</h2>

        {error && (
          <div className="banner error" role="alert">
            {error}
          </div>
        )}

        <label className="field">
          <span>Product name</span>
          <input value={values.name} onChange={set("name")} autoFocus />
        </label>

        <div className="row">
          <label className="field grow">
            <span>Brand</span>
            <input value={values.brand} onChange={set("brand")} />
          </label>
          <label className="field grow">
            <span>Category</span>
            <select value={values.category} onChange={set("category")}>
              <option value="">Choose one</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>Image URL</span>
          <input
            type="url"
            placeholder="https://example.com/bike.jpg"
            value={values.imageUrl}
            onChange={set("imageUrl")}
          />
        </label>

        {values.imageUrl.trim() && (
          <div style={{ marginBottom: "12px" }}>
            <img
              src={values.imageUrl.trim()}
              alt="Preview"
              style={{
                width: "100%",
                maxHeight: "150px",
                objectFit: "cover",
                borderRadius: "6px",
                border: "1px solid #d4d4d8",
              }}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        )}

        <div className="row">
          <label className="field grow">
            <span>Price (PHP)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={values.price}
              onChange={set("price")}
            />
          </label>
          <label className="field grow">
            <span>Stock</span>
            <input
              type="number"
              min="0"
              step="1"
              value={values.stock}
              onChange={set("stock")}
            />
          </label>
        </div>

        <label className="field">
          <span>Description</span>
          <textarea
            rows="3"
            value={values.description}
            onChange={set("description")}
          />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? "Saving..." : "Save product"}
          </button>
        </div>
      </form>
    </div>
  );
}
