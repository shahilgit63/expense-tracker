const express = require('express');
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const auth = require('../middleware/auth');

const router = express.Router();

// Every route below requires a valid login.
router.use(auth);

// Turn database errors into clear HTTP responses.
function handleError(res, err) {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(' ');
    return res.status(400).json({ error: message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid id or value.' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Server error. Try again.' });
}

// Only accept the fields we expect from the client. The owner is never taken from the client.
function pickFields(body) {
  const { title, amount, category, date } = body;
  const fields = { title, amount, category, date };
  Object.keys(fields).forEach((key) => fields[key] === undefined && delete fields[key]);
  return fields;
}

// Turn "2026-12" into a date range covering that whole month.
// Returns null when no month was given, and undefined when the month is invalid.
function monthRange(month) {
  if (!month) return null;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return undefined;
  const [year, m] = month.split('-').map(Number);
  return {
    $gte: new Date(Date.UTC(year, m - 1, 1)),
    $lt: new Date(Date.UTC(year, m, 1)),
  };
}

// READ: list MY expenses, newest first.
// Optional filters: /api/expenses?category=Food&month=2026-12
router.get('/', async (req, res) => {
  try {
    const range = monthRange(req.query.month);
    if (range === undefined) {
      return res.status(400).json({ error: 'Month must look like 2026-12.' });
    }

    const filter = { user: req.userId };
    if (req.query.category) filter.category = req.query.category;
    if (range) filter.date = range;

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    handleError(res, err);
  }
});

// READ: my total and count per category. Optional: /api/expenses/summary?month=2026-12
// Defined before '/:id' so "summary" is not read as an id.
router.get('/summary', async (req, res) => {
  try {
    const range = monthRange(req.query.month);
    if (range === undefined) {
      return res.status(400).json({ error: 'Month must look like 2026-12.' });
    }

    const match = { user: new mongoose.Types.ObjectId(req.userId) };
    if (range) match.date = range;

    const summary = await Expense.aggregate([
      { $match: match },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]);
    res.json(summary.map((row) => ({ category: row._id, total: row.total, count: row.count })));
  } catch (err) {
    handleError(res, err);
  }
});

// CREATE: the owner is the logged-in user.
router.post('/', async (req, res) => {
  try {
    const expense = await Expense.create({ ...pickFields(req.body), user: req.userId });
    res.status(201).json(expense);
  } catch (err) {
    handleError(res, err);
  }
});

// UPDATE: only if the expense belongs to me.
router.put('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      pickFields(req.body),
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ error: 'Expense not found.' });
    res.json(expense);
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE: only if the expense belongs to me.
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!expense) return res.status(404).json({ error: 'Expense not found.' });
    res.status(204).end();
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = router;