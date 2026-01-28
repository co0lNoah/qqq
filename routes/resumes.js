const express = require('express');
const Resume = require('../models/Resume');
const Template = require('../models/Template');
const Theme = require('../models/Theme');
const authenticateToken = require('../middleware/auth');
const puppeteer = require('puppeteer');

const router = express.Router();

// Get all resumes for the authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.userId });
    res.json({ resumes });
  } catch (error) {
    console.error('Get resumes error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a specific resume by ID
router.get('/:resumeId', authenticateToken, async (req, res) => {
  try {
    const resume = await Resume.findOne({ 
      _id: req.params.resumeId, 
      userId: req.user.userId 
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.json({ resume });
  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a new resume
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, templateId, themeId, contactInfo, summary, experiences, education, skills, projects, customSections, layout } = req.body;

    // Verify that the template and theme exist and belong to the user or are system templates
    const template = await Template.findById(templateId);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const theme = await Theme.findById(themeId);
    if (!theme) {
      return res.status(404).json({ error: 'Theme not found' });
    }

    const resume = new Resume({
      userId: req.user.userId,
      title,
      templateId,
      themeId,
      contactInfo,
      summary,
      experiences,
      education,
      skills,
      projects,
      customSections,
      layout
    });

    await resume.save();

    res.status(201).json({
      message: 'Resume created successfully',
      resume
    });
  } catch (error) {
    console.error('Create resume error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update a resume by ID
router.put('/:resumeId', authenticateToken, async (req, res) => {
  try {
    const updates = req.body;
    // Prevent changing the userId
    delete updates.userId;
    delete updates._id;
    delete updates.createdAt;
    delete updates.updatedAt;

    // Update the last modified timestamp
    updates.lastModified = new Date();

    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.resumeId, userId: req.user.userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.json({
      message: 'Resume updated successfully',
      resume
    });
  } catch (error) {
    console.error('Update resume error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete a resume by ID
router.delete('/:resumeId', authenticateToken, async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({
      _id: req.params.resumeId,
      userId: req.user.userId
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Publish a resume (make it public)
router.patch('/:resumeId/publish', authenticateToken, async (req, res) => {
  try {
    const { isPublic } = req.body;

    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.resumeId, userId: req.user.userId },
      { 
        isPublic: !!isPublic,
        publishedAt: !!isPublic ? new Date() : null
      },
      { new: true }
    );

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.json({
      message: `Resume ${isPublic ? 'published' : 'unpublished'} successfully`,
      resume
    });
  } catch (error) {
    console.error('Publish resume error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Export resume to PDF
router.get('/:resumeId/export/pdf', authenticateToken, async (req, res) => {
  try {
    const resume = await Resume.findOne({ 
      _id: req.params.resumeId, 
      userId: req.user.userId 
    }).populate(['templateId', 'themeId']);

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Generate HTML for the resume based on template and theme
    const html = generateResumeHTML(resume);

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
    res.setHeader('Content-Disposition', `attachment; filename="${resume.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf"`);
    
    res.send(pdf);
  } catch (error) {
    console.error('Export resume to PDF error:', error);
    res.status(500).json({ error: 'Server error during PDF generation' });
  }
});

// Helper function to generate resume HTML
function generateResumeHTML(resume) {
  // This is a simplified version - in a real application, you'd have more complex template rendering
  const theme = resume.themeId;
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${resume.title}</title>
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
        .contact-info {
          margin-bottom: 20px;
        }
        .section {
          margin-bottom: 20px;
        }
        .section-title {
          color: ${theme.colors.primary};
          border-bottom: 1px solid ${theme.colors.secondary};
          padding-bottom: 5px;
          margin-bottom: 10px;
        }
        .experience-item, .education-item, .skill-item, .project-item {
          margin-bottom: 15px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${resume.contactInfo.fullName}</h1>
        <div class="contact-info">
          <p>Email: ${resume.contactInfo.email}</p>
          <p>Phone: ${resume.contactInfo.phone || 'N/A'}</p>
          <p>Address: ${resume.contactInfo.address || 'N/A'}</p>
          ${resume.contactInfo.linkedin ? `<p>LinkedIn: ${resume.contactInfo.linkedin}</p>` : ''}
          ${resume.contactInfo.github ? `<p>GitHub: ${resume.contactInfo.github}</p>` : ''}
        </div>
      </div>
      
      ${resume.summary ? `
      <div class="section">
        <h2 class="section-title">Summary</h2>
        <p>${resume.summary}</p>
      </div>
      ` : ''}
      
      ${resume.experiences && resume.experiences.length > 0 ? `
      <div class="section">
        <h2 class="section-title">Experience</h2>
        ${resume.experiences.map(exp => `
          <div class="experience-item">
            <h3>${exp.position} at ${exp.company}</h3>
            <p>${new Date(exp.startDate).getFullYear()} - ${exp.endDate ? new Date(exp.endDate).getFullYear() : 'Present'}</p>
            <p>${exp.description || ''}</p>
          </div>
        `).join('')}
      </div>
      ` : ''}
      
      ${resume.education && resume.education.length > 0 ? `
      <div class="section">
        <h2 class="section-title">Education</h2>
        ${resume.education.map(edu => `
          <div class="education-item">
            <h3>${edu.degree} in ${edu.fieldOfStudy}</h3>
            <p>${edu.institution}</p>
            <p>${new Date(edu.startDate).getFullYear()} - ${edu.endDate ? new Date(edu.endDate).getFullYear() : 'Present'}</p>
          </div>
        `).join('')}
      </div>
      ` : ''}
      
      ${resume.skills && resume.skills.length > 0 ? `
      <div class="section">
        <h2 class="section-title">Skills</h2>
        <div>
          ${resume.skills.map(skill => `
            <span class="skill-item">${skill.name}</span>
          `).join(', ')}
        </div>
      </div>
      ` : ''}
      
      ${resume.projects && resume.projects.length > 0 ? `
      <div class="section">
        <h2 class="section-title">Projects</h2>
        ${resume.projects.map(project => `
          <div class="project-item">
            <h3>${project.title}</h3>
            <p>${project.description || ''}</p>
            ${project.technologies && project.technologies.length > 0 ? `
              <p>Technologies: ${project.technologies.join(', ')}</p>
            ` : ''}
          </div>
        `).join('')}
      </div>
      ` : ''}
      
      ${resume.customSections && resume.customSections.length > 0 ? `
      <div class="section">
        <h2 class="section-title">Additional Information</h2>
        ${resume.customSections.map(section => `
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