const express = require('express');
const Portfolio = require('../models/Portfolio');
const Template = require('../models/Template');
const Theme = require('../models/Theme');
const authenticateToken = require('../middleware/auth');
const puppeteer = require('puppeteer');

const router = express.Router();

// Get all portfolios for the authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const portfolios = await Portfolio.find({ userId: req.user.userId });
    res.json({ portfolios });
  } catch (error) {
    console.error('Get portfolios error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a specific portfolio by ID
router.get('/:portfolioId', authenticateToken, async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ 
      _id: req.params.portfolioId, 
      userId: req.user.userId 
    });

    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    res.json({ portfolio });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a new portfolio
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { 
      title, 
      slug, 
      templateId, 
      themeId, 
      header, 
      hero, 
      about, 
      services, 
      projects, 
      testimonials, 
      contact, 
      customSections 
    } = req.body;

    // Verify that the template and theme exist and belong to the user or are system templates
    const template = await Template.findById(templateId);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const theme = await Theme.findById(themeId);
    if (!theme) {
      return res.status(404).json({ error: 'Theme not found' });
    }

    // Ensure slug is unique
    const existingPortfolio = await Portfolio.findOne({ slug });
    if (existingPortfolio) {
      return res.status(400).json({ error: 'Portfolio slug already exists' });
    }

    const portfolio = new Portfolio({
      userId: req.user.userId,
      title,
      slug,
      templateId,
      themeId,
      header,
      hero,
      about,
      services,
      projects,
      testimonials,
      contact,
      customSections
    });

    await portfolio.save();

    res.status(201).json({
      message: 'Portfolio created successfully',
      portfolio
    });
  } catch (error) {
    console.error('Create portfolio error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update a portfolio by ID
router.put('/:portfolioId', authenticateToken, async (req, res) => {
  try {
    const updates = req.body;
    // Prevent changing the userId
    delete updates.userId;
    delete updates._id;
    delete updates.createdAt;
    delete updates.updatedAt;

    // Update the last modified timestamp
    updates.lastModified = new Date();

    const portfolio = await Portfolio.findOneAndUpdate(
      { _id: req.params.portfolioId, userId: req.user.userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    res.json({
      message: 'Portfolio updated successfully',
      portfolio
    });
  } catch (error) {
    console.error('Update portfolio error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete a portfolio by ID
router.delete('/:portfolioId', authenticateToken, async (req, res) => {
  try {
    const portfolio = await Portfolio.findOneAndDelete({
      _id: req.params.portfolioId,
      userId: req.user.userId
    });

    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    res.json({ message: 'Portfolio deleted successfully' });
  } catch (error) {
    console.error('Delete portfolio error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Publish a portfolio (make it public)
router.patch('/:portfolioId/publish', authenticateToken, async (req, res) => {
  try {
    const { isPublic } = req.body;

    const portfolio = await Portfolio.findOneAndUpdate(
      { _id: req.params.portfolioId, userId: req.user.userId },
      { 
        isPublic: !!isPublic,
        publishedAt: !!isPublic ? new Date() : null
      },
      { new: true }
    );

    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    res.json({
      message: `Portfolio ${isPublic ? 'published' : 'unpublished'} successfully`,
      portfolio
    });
  } catch (error) {
    console.error('Publish portfolio error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Export portfolio to PDF
router.get('/:portfolioId/export/pdf', authenticateToken, async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ 
      _id: req.params.portfolioId, 
      userId: req.user.userId 
    }).populate(['templateId', 'themeId']);

    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    // Generate HTML for the portfolio based on template and theme
    const html = generatePortfolioHTML(portfolio);

    // Use Puppeteer to generate PDF
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    
    await page.setContent(html, { waitUntil: 'networkidle0' });
    await page.waitForNetworkIdle();
    
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        bottom: '20px',
        left: '20px',
        right: '20px'
      }
    });

    await browser.close();

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${portfolio.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf"`);
    
    res.send(pdf);
  } catch (error) {
    console.error('Export portfolio to PDF error:', error);
    res.status(500).json({ error: 'Server error during PDF generation' });
  }
});

// Helper function to generate portfolio HTML
function generatePortfolioHTML(portfolio) {
  // This is a simplified version - in a real application, you'd have more complex template rendering
  const theme = portfolio.themeId;
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${portfolio.title}</title>
      <style>
        body {
          font-family: ${theme.typography.fontFamily};
          font-size: ${theme.typography.fontSize.base};
          color: ${theme.colors.text};
          background-color: ${theme.colors.background};
          margin: 0;
          padding: 20px;
        }
        .header {
          border-bottom: 2px solid ${theme.colors.primary};
          padding-bottom: 10px;
          margin-bottom: 20px;
        }
        .hero {
          text-align: center;
          padding: 40px 20px;
          margin-bottom: 30px;
          background-color: ${theme.colors.primary};
          color: white;
        }
        .section {
          margin-bottom: 30px;
        }
        .section-title {
          color: ${theme.colors.primary};
          border-bottom: 1px solid ${theme.colors.secondary};
          padding-bottom: 10px;
          margin-bottom: 20px;
        }
        .project-item, .service-item, .testimonial-item {
          margin-bottom: 20px;
          padding: 15px;
          border: 1px solid ${theme.colors.secondary};
          border-radius: ${theme.borderRadius};
        }
        .project-images {
          display: flex;
          gap: 10px;
          margin-top: 10px;
        }
        .project-image {
          max-width: 100px;
          max-height: 100px;
          object-fit: cover;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${portfolio.title}</h1>
        ${portfolio.header?.navigation && portfolio.header.navigation.length > 0 ? `
        <nav>
          ${portfolio.header.navigation.map(item => `<a href="${item.url}">${item.label}</a>`).join(' | ')}
        </nav>
        ` : ''}
      </div>
      
      ${portfolio.hero ? `
      <div class="hero">
        <h2>${portfolio.hero.title || ''}</h2>
        <h3>${portfolio.hero.subtitle || ''}</h3>
        <p>${portfolio.hero.description || ''}</p>
        ${portfolio.hero.ctaText && portfolio.hero.ctaUrl ? `
          <a href="${portfolio.hero.ctaUrl}" style="background-color: ${theme.colors.accent}; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px;">
            ${portfolio.hero.ctaText}
          </a>
        ` : ''}
      </div>
      ` : ''}
      
      ${portfolio.about ? `
      <div class="section">
        <h2 class="section-title">About</h2>
        <div>
          ${portfolio.about.image ? `<img src="${portfolio.about.image}" alt="About image" style="max-width: 200px; margin-bottom: 15px;">` : ''}
          <p>${portfolio.about.content || ''}</p>
        </div>
      </div>
      ` : ''}
      
      ${portfolio.services && portfolio.services.length > 0 ? `
      <div class="section">
        <h2 class="section-title">Services</h2>
        ${portfolio.services.map(service => `
          <div class="service-item">
            <h3>${service.title}</h3>
            <p>${service.description || ''}</p>
          </div>
        `).join('')}
      </div>
      ` : ''}
      
      ${portfolio.projects && portfolio.projects.length > 0 ? `
      <div class="section">
        <h2 class="section-title">Projects</h2>
        ${portfolio.projects.map(project => `
          <div class="project-item">
            <h3>${project.title}</h3>
            <p>${project.description || ''}</p>
            ${project.technologies && project.technologies.length > 0 ? `
              <p><strong>Technologies:</strong> ${project.technologies.join(', ')}</p>
            ` : ''}
            ${project.images && project.images.length > 0 ? `
              <div class="project-images">
                ${project.images.map(img => 
                  img.url ? `<img src="${img.url}" alt="${img.alt || 'Project image'}" class="project-image">` : ''
                ).join('')}
              </div>
            ` : ''}
            ${project.url ? `<p><a href="${project.url}">View Project</a></p>` : ''}
            ${project.githubUrl ? `<p><a href="${project.githubUrl}">GitHub</a></p>` : ''}
          </div>
        `).join('')}
      </div>
      ` : ''}
      
      ${portfolio.testimonials && portfolio.testimonials.length > 0 ? `
      <div class="section">
        <h2 class="section-title">Testimonials</h2>
        ${portfolio.testimonials.map(testimonial => `
          <div class="testimonial-item">
            <h3>${testimonial.name}${testimonial.company ? ` - ${testimonial.company}` : ''}</h3>
            <p>${testimonial.content}</p>
            ${testimonial.rating ? `<p>Rating: ${testimonial.rating}/5</p>` : ''}
          </div>
        `).join('')}
      </div>
      ` : ''}
      
      ${portfolio.contact ? `
      <div class="section">
        <h2 class="section-title">Contact</h2>
        <div>
          ${portfolio.contact.email ? `<p>Email: ${portfolio.contact.email}</p>` : ''}
          ${portfolio.contact.phone ? `<p>Phone: ${portfolio.contact.phone}</p>` : ''}
          ${portfolio.contact.address ? `<p>Address: ${portfolio.contact.address}</p>` : ''}
          ${portfolio.contact.socialLinks && portfolio.contact.socialLinks.length > 0 ? `
            <div>
              <h4>Social Links:</h4>
              ${portfolio.contact.socialLinks.map(link => `<p>${link.platform}: ${link.url}</p>`).join('')}
            </div>
          ` : ''}
        </div>
      </div>
      ` : ''}
      
      ${portfolio.customSections && portfolio.customSections.length > 0 ? `
      <div class="section">
        <h2 class="section-title">Additional Information</h2>
        ${portfolio.customSections.map(section => `
          <div>
            <h3>${section.title}</h3>
            <p>${section.content}</p>
          </div>
        `).join('')}
      </div>
      ` : ''}
    </body>
    </html>
  `;
}

module.exports = router;