const express = require('express');
const Theme = require('../models/Theme');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// Get all themes with optional filters
router.get('/', async (req, res) => {
  try {
    const { isPremium, isDefault, search } = req.query;
    let filters = { isActive: true };

    if (isPremium !== undefined) filters.isPremium = isPremium === 'true';
    if (isDefault !== undefined) filters.isDefault = isDefault === 'true';
    if (search) {
      filters.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const themes = await Theme.find(filters);
    res.json({ themes });
  } catch (error) {
    console.error('Get themes error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a specific theme by ID
router.get('/:themeId', async (req, res) => {
  try {
    const theme = await Theme.findById(req.params.themeId);
    if (!theme) {
      return res.status(404).json({ error: 'Theme not found' });
    }
    res.json({ theme });
  } catch (error) {
    console.error('Get theme error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's custom themes
router.get('/user/:userId', authenticateToken, async (req, res) => {
  try {
    // Only allow users to get their own themes
    if (req.params.userId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const themes = await Theme.find({ createdBy: req.params.userId });
    res.json({ themes });
  } catch (error) {
    console.error('Get user themes error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a new theme
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description, colors, typography, spacing, borderRadius, shadows } = req.body;

    const theme = new Theme({
      name,
      description,
      colors,
      typography,
      spacing,
      borderRadius,
      shadows,
      createdBy: req.user.userId
    });

    await theme.save();

    res.status(201).json({
      message: 'Theme created successfully',
      theme
    });
  } catch (error) {
    console.error('Create theme error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update a theme by ID
router.put('/:themeId', authenticateToken, async (req, res) => {
  try {
    const updates = req.body;
    // Prevent changing the creator
    delete updates.createdBy;
    delete updates._id;
    delete updates.createdAt;
    delete updates.updatedAt;

    const theme = await Theme.findByIdAndUpdate(
      req.params.themeId,
      updates,
      { new: true, runValidators: true }
    );

    if (!theme) {
      return res.status(404).json({ error: 'Theme not found' });
    }

    res.json({
      message: 'Theme updated successfully',
      theme
    });
  } catch (error) {
    console.error('Update theme error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete a theme by ID
router.delete('/:themeId', authenticateToken, async (req, res) => {
  try {
    const theme = await Theme.findByIdAndDelete(req.params.themeId);
    if (!theme) {
      return res.status(404).json({ error: 'Theme not found' });
    }

    res.json({ message: 'Theme deleted successfully' });
  } catch (error) {
    console.error('Delete theme error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;