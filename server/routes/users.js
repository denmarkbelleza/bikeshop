const express = require("express");
const User = require("../models/User");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /api/users (Admin only)
router.get("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/users/:id (Admin only)
router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user.id)) {
      return res
        .status(400)
        .json({ message: "Cannot delete your own active admin account." });
    }

    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
