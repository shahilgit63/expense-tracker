const mongoose = require('mongoose');

const CATEGORIES = ['Food', 'Transport', 'Rent', 'Shopping', 'Bills', 'Health', 'Other'];

// A schema describes the shape of each document stored in MongoDB.
const expenseSchema = new mongoose.Schema(
  {
    // The owner of this expense. Every query will filter by this.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required.'],
      trim: true,
      maxlength: [80, 'Title must be 80 characters or fewer.'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required.'],
      min: [0.01, 'Amount must be greater than 0.'],
    },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: 'Pick a valid category.' },
      default: 'Other',
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model('Expense', expenseSchema);
module.exports.CATEGORIES = CATEGORIES;