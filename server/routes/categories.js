const express = require("express");
const Category = require("../models/Category");
const Product = require("../models/Product");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// READ all
router.get(
  "/",
  wrap(async (req, res) => {
    res.json(await Category.find().sort({ name: 1 }));
  }),
);

// CREATE (Admin only)
router.post(
  "/",
  requireAuth,
  requireAdmin,
  wrap(async (req, res) => {
    const category = await Category.create({ name: req.body.name });
    res.status(201).json(category);
  }),
);

// UPDATE (Admin only)
router.put(
  "/:id",
  requireAuth,
  requireAdmin,
  wrap(async (req, res) => {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name: req.body.name },
      { new: true, runValidators: true },
    );
    if (!category)
      return res.status(404).json({ message: "Category not found." });
    res.json(category);
  }),
);

// DELETE (Admin only, blocked while products still use it)
router.delete(
  "/:id",
  requireAuth,
  requireAdmin,
  wrap(async (req, res) => {
    const inUse = await Product.countDocuments({ category: req.params.id });
    if (inUse > 0) {
      return res.status(409).json({
        message: `Cannot delete: ${inUse} product${inUse > 1 ? "s use" : " uses"} this category.`,
      });
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category)
      return res.status(404).json({ message: "Category not found." });
    res.status(204).end();
  }),
);

module.exports = router;
