const mongoose = require('mongoose');

const colorSchema = new mongoose.Schema({
  primary: {
    type: String,
    default: '#2563eb'
  },
  secondary: {
    type: String,
    default: '#64748b'
  },
  accent: {
    type: String,
    default: '#f59e0b'
  },
  background: {
    type: String,
    default: '#ffffff'
  },
  text: {
    type: String,
    default: '#1e293b'
  },
  textSecondary: {
    type: String,
    default: '#64748b'
  }
});

const typographySchema = new mongoose.Schema({
  fontFamily: {
    type: String,
    default: 'Arial, sans-serif'
  },
  fontSize: {
    base: {
      type: String,
      default: '16px'
    },
    heading: {
      type: String,
      default: '24px'
    },
    subheading: {
      type: String,
      default: '20px'
    }
  }
});

const themeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  colors: colorSchema,
  typography: typographySchema,
  spacing: {
    small: {
      type: String,
      default: '8px'
    },
    medium: {
      type: String,
      default: '16px'
    },
    large: {
      type: String,
      default: '24px'
    }
  },
  borderRadius: {
    type: String,
    default: '4px'
  },
  shadows: {
    small: {
      type: String,
      default: '0 1px 3px rgba(0,0,0,0.12)'
    },
    medium: {
      type: String,
      default: '0 4px 6px rgba(0,0,0,0.16)'
    },
    large: {
      type: String,
      default: '0 10px 15px rgba(0,0,0,0.2)'
    }
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Theme', themeSchema);