// routes/categories.js
const express = require('express');
const Category = require('../models/Category');
const auth = require('../middlewares/auth'); // use existing auth middleware
const roles = require('../middlewares/roles');

const router = express.Router();

// Create category (only allow authenticated users with Admin/Manager roles)
router.post('/', auth, roles('Admin', 'Manager'), async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: 'Category name is required' });
    const normalized = name.trim();
    const existing = await Category.findOne({ name: normalized }).collation({ locale: 'en', strength: 2 });
    if (existing) return res.status(400).json({ message: 'Category already exists' });
    const cat = new Category({ name: normalized, description });
    await cat.save();
    res.status(201).json(cat);
  } catch (err) {
    // handle duplicate key race condition
    if (err.code === 11000) return res.status(400).json({ message: 'Category already exists' });
    console.error('createCategory (route):', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// List categories (optional)
router.get('/', auth, async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    console.error('getCategories (route):', err);
    res.status(500).json({ message: 'Server error' });
  }
});


router.put("/:id", async (req, res) => {
  const { name, description } = req.body;
  const updated = await Category.findByIdAndUpdate(
    req.params.id,
    { name, description },
    { new: true }
  );
  res.json(updated);
});

// ✅ Delete category
router.delete("/:id", async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: "Category deleted" });
});





module.exports = router;