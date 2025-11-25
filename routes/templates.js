const express = require('express');
const Template = require('../models/Template');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// Get all templates with optional filters
router.get('/', async (req, res) => {
  try {
    const { category, type, isPremium, search } = req.query;
    let filters = { isActive: true };

    if (category) filters.category = category;
    if (type) filters.type = type;
    if (isPremium !== undefined) filters.isPremium = isPremium === 'true';
    if (search) {
      filters.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const templates = await Template.find(filters);
    res.json({ templates });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a specific template by ID
router.get('/:templateId', async (req, res) => {
  try {
    const template = await Template.findById(req.params.templateId);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json({ template });
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a new template (admin or premium users)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description, category, type, layouts, thumbnail, tags } = req.body;

    const template = new Template({
      name,
      description,
      category,
      type,
      layouts,
      thumbnail,
      tags,
      createdBy: req.user.userId
    });

    await template.save();

    res.status(201).json({
      message: 'Template created successfully',
      template
    });
  } catch (error) {
    console.error('Create template error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update a template by ID
router.put('/:templateId', authenticateToken, async (req, res) => {
  try {
    const updates = req.body;
    // Prevent changing the creator
    delete updates.createdBy;
    delete updates._id;
    delete updates.createdAt;
    delete updates.updatedAt;

    const template = await Template.findByIdAndUpdate(
      req.params.templateId,
      updates,
      { new: true, runValidators: true }
    );

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    res.json({
      message: 'Template updated successfully',
      template
    });
  } catch (error) {
    console.error('Update template error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete a template by ID (admin only)
router.delete('/:templateId', authenticateToken, async (req, res) => {
  try {
    const template = await Template.findByIdAndDelete(req.params.templateId);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Delete template error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;