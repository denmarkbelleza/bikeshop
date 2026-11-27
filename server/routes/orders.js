const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// POST /api/orders
// Expects body: { items: [{ productId, qty }] }
router.post("/", async (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Walang items sa order." });
    }

    const updatedItems = [];

    for (const item of items) {
      const productId = item.productId || item._id;
      const qty = Number(item.qty);

      if (!productId || !Number.isInteger(qty) || qty <= 0) {
        return res
          .status(400)
          .json({ message: "Invalid order item o quantity." });
      }

      
      const updated = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true },
      );

      if (!updated) {
        return res.status(400).json({
          message: `Kulang o ubos na ang stock para sa product ID: ${productId}`,
        });
      }

      updatedItems.push({
        productId: updated._id,
        name: updated.name,
        qty,
        remainingStock: updated.stock,
      });
    }

    return res.status(201).json({
      message: "Order placed and stock updated.",
      items: updatedItems,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Server error" });
  }
});

module.exports = router;
