const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  category: String,
  technologies: [String],
  startDate: Date,
  endDate: Date,
  url: String,
  githubUrl: String,
  images: [{
    url: String,
    alt: String,
    isThumbnail: {
      type: Boolean,
      default: false
    }
  }],
  featured: {
    type: Boolean,
    default: false
  }
});

const serviceSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  icon: String
});

const testimonialSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  company: String,
  content: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  date: Date
});

const portfolioSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  templateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Template',
    required: true
  },
  themeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Theme',
    required: true
  },
  header: {
    logo: String,
    navigation: [{
      label: String,
      url: String
    }]
  },
  hero: {
    title: String,
    subtitle: String,
    description: String,
    ctaText: String,
    ctaUrl: String,
    backgroundImage: String
  },
  about: {
    title: String,
    content: String,
    image: String
  },
  services: [serviceSchema],
  projects: [projectSchema],
  testimonials: [testimonialSchema],
  contact: {
    email: String,
    phone: String,
    address: String,
    socialLinks: [{
      platform: String,
      url: String
    }]
  },
  customSections: [{
    id: String,
    title: String,
    content: String,
    type: String // 'text', 'gallery', 'form', etc.
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  isDraft: {
    type: Boolean,
    default: true
  },
  publishedAt: Date,
  lastModified: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Portfolio', portfolioSchema);