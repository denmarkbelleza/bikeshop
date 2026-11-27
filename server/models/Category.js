const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required.'],
      trim: true,
      unique: true,
      maxlength: [40, 'Category name must be 40 characters or fewer.'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);
