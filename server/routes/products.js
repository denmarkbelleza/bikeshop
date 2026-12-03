const express = require("express");
const Product = require("../models/Product");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const pick = (b) => ({
  name: b.name,
  brand: b.brand,
  imageUrl: b.imageUrl || "",
  category: b.category,
  price: b.price,
  stock: b.stock,
  description: b.description,
});

// READ all (optional ?q=search&category=id)
router.get(
  "/",
  wrap(async (req, res) => {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.q) {
      const rx = new RegExp(escapeRegex(req.query.q), "i");
      filter.$or = [{ name: rx }, { brand: rx }];
    }
    const products = await Product.find(filter)
      .populate("category", "name")
      .sort({ name: 1 });
    res.json(products);
  }),
);

// READ one
router.get(
  "/:id",
  wrap(async (req, res) => {
    const product = await Product.findById(req.params.id).populate(
      "category",
      "name",
    );
    if (!product)
      return res.status(404).json({ message: "Product not found." });
    res.json(product);
  }),
);

// CREATE (Admin only)
router.post(
  "/",
  requireAuth,
  requireAdmin,
  wrap(async (req, res) => {
    const created = await Product.create(pick(req.body));
    res.status(201).json(await created.populate("category", "name"));
  }),
);

// UPDATE (Admin only)
router.put(
  "/:id",
  requireAuth,
  requireAdmin,
  wrap(async (req, res) => {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      pick(req.body),
      {
        new: true,
        runValidators: true,
      },
    ).populate("category", "name");
    if (!product)
      return res.status(404).json({ message: "Product not found." });
    res.json(product);
  }),
);

// DELETE (Admin only)
router.delete(
  "/:id",
  requireAuth,
  requireAdmin,
  wrap(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Product not found." });
    res.status(204).end();
  }),
);

module.exports = router;
