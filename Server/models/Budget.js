const mongoose = require('mongoose');
const { CATEGORIES } = require('./Expense');

// One budget = one monthly spending limit for one category, owned by one user.
const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: 'Pick a valid category.' },
      required: true,
    },
    limit: {
      type: Number,
      required: [true, 'Limit is required.'],
      min: [1, 'Limit must be at least 1.'],
    },
  },
  { timestamps: true }
);

// A user can have only one budget per category.
budgetSchema.index({ user: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);