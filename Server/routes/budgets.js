const express = require('express');
const Budget = require('../models/Budget');
const { CATEGORIES } = require('../models/Expense');
const auth = require('../middleware/auth');

const router = express.Router();

// Every route below requires a valid login.
router.use(auth);

const shape = (b) => ({ category: b.category, limit: b.limit });

// READ: all my budgets.
router.get('/', async (req, res) => {
  try {
    const budgets = await Budget.find({ user: req.userId });
    res.json(budgets.map(shape));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error. Try again.' });
  }
});

// CREATE or UPDATE: set the monthly limit for one category.
router.put('/:category', async (req, res) => {
  try {
    const { category } = req.params;
    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Pick a valid category.' });
    }

    const limit = Number(req.body.limit);
    if (!(limit >= 1)) {
      return res.status(400).json({ error: 'Limit must be at least 1.' });
    }

    const budget = await Budget.findOneAndUpdate(
      { user: req.userId, category },
      { limit },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json(shape(budget));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error. Try again.' });
  }
});

// DELETE: remove the budget for one category.
router.delete('/:category', async (req, res) => {
  try {
    await Budget.deleteOne({ user: req.userId, category: req.params.category });
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error. Try again.' });
  }
});

module.exports = router;