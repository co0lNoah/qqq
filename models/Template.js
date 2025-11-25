const mongoose = require('mongoose');

const elementSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['text', 'image', 'section', 'header', 'footer', 'contact', 'skills', 'experience', 'education', 'projects']
  },
  content: mongoose.Schema.Types.Mixed,
  styles: mongoose.Schema.Types.Mixed,
  position: {
    x: Number,
    y: Number
  },
  size: {
    width: Number,
    height: Number
  }
});

const layoutSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  elements: [elementSchema],
  thumbnail: String
});

const templateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    required: true,
    enum: ['resume', 'portfolio', 'both']
  },
  type: {
    type: String,
    required: true,
    enum: ['resume', 'portfolio']
  },
  layouts: [layoutSchema],
  thumbnail: String,
  isPremium: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null // System templates have no creator
  },
  tags: [{
    type: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Template', templateSchema);