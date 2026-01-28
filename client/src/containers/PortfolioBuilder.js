import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import styled from 'styled-components';

const PortfolioBuilderContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const BuilderHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
`;

const BuilderTitle = styled.h1`
  font-size: 1.5rem;
  color: #333;
  margin: 0;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
`;

const Button = styled.button`
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background-color 0.2s;

  &:hover {
    opacity: 0.9;
  }

  &.btn-primary {
    background-color: #007bff;
    color: white;
  }

  &.btn-secondary {
    background-color: #6c757d;
    color: white;
  }

  &.btn-success {
    background-color: #28a745;
    color: white;
  }

  &.btn-danger {
    background-color: #dc3545;
    color: white;
  }
`;

const BuilderContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 2rem;
`;

const EditorSection = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
`;

const SidebarSection = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.2rem;
  margin-top: 0;
  margin-bottom: 1rem;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 0.5rem;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const FormGroup = styled.div`
  margin-bottom: 1rem;
`;

const FormLabel = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #555;
`;

const FormInput = styled.input`
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;

  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
  }
`;

const FormTextarea = styled.textarea`
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
  }
`;

const FormSelect = styled.select`
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;

  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
  }
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const SectionActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ItemList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const ItemCard = styled.div`
  border: 1px solid #eee;
  border-radius: 4px;
  padding: 1rem;
  background-color: #f9f9f9;
`;

const PortfolioPreview = styled.div`
  margin-top: 2rem;
  padding: 2rem;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const PortfolioBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [portfolioData, setPortfolioData] = useState({
    title: '',
    slug: '',
    templateId: '',
    themeId: '',
    header: {
      logo: '',
      navigation: []
    },
    hero: {
      title: '',
      subtitle: '',
      description: '',
      ctaText: '',
      ctaUrl: '',
      backgroundImage: ''
    },
    about: {
      title: '',
      content: '',
      image: ''
    },
    services: [],
    projects: [],
    testimonials: [],
    contact: {
      email: '',
      phone: '',
      address: '',
      socialLinks: []
    },
    customSections: []
  });

  // Fetch portfolio if editing existing
  const { data: existingPortfolio, isLoading } = useQuery(
    ['portfolio', id],
    () => axios.get(`/api/portfolios/${id}`).then(res => res.data.portfolio),
    {
      enabled: !!id,
      onSuccess: (data) => {
        setPortfolioData(data);
      }
    }
  );

  // Fetch templates and themes
  const { data: templates = [] } = useQuery(
    'templates',
    () => axios.get('/api/templates').then(res => res.data.templates)
  );

  const { data: themes = [] } = useQuery(
    'themes',
    () => axios.get('/api/themes').then(res => res.data.themes)
  );

  // Mutations
  const createPortfolioMutation = useMutation(
    (data) => axios.post('/api/portfolios', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('userPortfolios');
        navigate('/dashboard');
      }
    }
  );

  const updatePortfolioMutation = useMutation(
    (data) => axios.put(`/api/portfolios/${id}`, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['portfolio', id]);
        queryClient.invalidateQueries('userPortfolios');
      }
    }
  );

  const exportPortfolioMutation = useMutation(
    (portfolioId) => axios.get(`/api/portfolios/${portfolioId}/export/pdf`, { 
      responseType: 'blob' 
    }),
    {
      onSuccess: (response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${portfolioData.title || 'portfolio'}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    }
  );

  const handleSave = () => {
    if (id) {
      updatePortfolioMutation.mutate(portfolioData);
    } else {
      createPortfolioMutation.mutate(portfolioData);
    }
  };

  const handleExport = () => {
    if (id) {
      exportPortfolioMutation.mutate(id);
    }
  };

  const updateHeader = (field, value) => {
    setPortfolioData({
      ...portfolioData,
      header: {
        ...portfolioData.header,
        [field]: value
      }
    });
  };

  const updateHero = (field, value) => {
    setPortfolioData({
      ...portfolioData,
      hero: {
        ...portfolioData.hero,
        [field]: value
      }
    });
  };

  const updateAbout = (field, value) => {
    setPortfolioData({
      ...portfolioData,
      about: {
        ...portfolioData.about,
        [field]: value
      }
    });
  };

  const updateContact = (field, value) => {
    setPortfolioData({
      ...portfolioData,
      contact: {
        ...portfolioData.contact,
        [field]: value
      }
    });
  };

  const addService = () => {
    setPortfolioData({
      ...portfolioData,
      services: [
        ...portfolioData.services,
        {
          id: Date.now().toString(),
          title: '',
          description: '',
          icon: ''
        }
      ]
    });
  };

  const updateService = (index, field, value) => {
    const newServices = [...portfolioData.services];
    newServices[index] = { ...newServices[index], [field]: value };
    setPortfolioData({ ...portfolioData, services: newServices });
  };

  const removeService = (index) => {
    const newServices = [...portfolioData.services];
    newServices.splice(index, 1);
    setPortfolioData({ ...portfolioData, services: newServices });
  };

  const addProject = () => {
    setPortfolioData({
      ...portfolioData,
      projects: [
        ...portfolioData.projects,
        {
          id: Date.now().toString(),
          title: '',
          description: '',
          category: '',
          technologies: [],
          startDate: '',
          endDate: '',
          url: '',
          githubUrl: '',
          images: [],
          featured: false
        }
      ]
    });
  };

  const updateProject = (index, field, value) => {
    const newProjects = [...portfolioData.projects];
    newProjects[index] = { ...newProjects[index], [field]: value };
    setPortfolioData({ ...portfolioData, projects: newProjects });
  };

  const removeProject = (index) => {
    const newProjects = [...portfolioData.projects];
    newProjects.splice(index, 1);
    setPortfolioData({ ...portfolioData, projects: newProjects });
  };

  const addTestimonial = () => {
    setPortfolioData({
      ...portfolioData,
      testimonials: [
        ...portfolioData.testimonials,
        {
          id: Date.now().toString(),
          name: '',
          company: '',
          content: '',
          rating: 5,
          date: new Date().toISOString().split('T')[0]
        }
      ]
    });
  };

  const updateTestimonial = (index, field, value) => {
    const newTestimonials = [...portfolioData.testimonials];
    newTestimonials[index] = { ...newTestimonials[index], [field]: value };
    setPortfolioData({ ...portfolioData, testimonials: newTestimonials });
  };

  const removeTestimonial = (index) => {
    const newTestimonials = [...portfolioData.testimonials];
    newTestimonials.splice(index, 1);
    setPortfolioData({ ...portfolioData, testimonials: newTestimonials });
  };

  if (isLoading) {
    return <div className="loading">Loading portfolio...</div>;
  }

  return (
    <PortfolioBuilderContainer>
      <BuilderHeader>
        <BuilderTitle>{id ? 'Edit Portfolio' : 'Create New Portfolio'}</BuilderTitle>
        <ButtonGroup>
          <Button className="btn-secondary" onClick={() => navigate('/dashboard')}>
            Cancel
          </Button>
          <Button className="btn-primary" onClick={handleSave}>
            {createPortfolioMutation.isLoading || updatePortfolioMutation.isLoading ? 'Saving...' : 'Save'}
          </Button>
          {id && (
            <Button className="btn-success" onClick={handleExport}>
              {exportPortfolioMutation.isLoading ? 'Exporting...' : 'Export to PDF'}
            </Button>
          )}
        </ButtonGroup>
      </BuilderHeader>

      <BuilderContent>
        <EditorSection>
          <SectionTitle>Portfolio Details</SectionTitle>
          
          <FormGrid>
            <FormGroup>
              <FormLabel>Title</FormLabel>
              <FormInput
                type="text"
                value={portfolioData.title}
                onChange={(e) => setPortfolioData({ ...portfolioData, title: e.target.value })}
                placeholder="My Professional Portfolio"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>URL Slug</FormLabel>
              <FormInput
                type="text"
                value={portfolioData.slug}
                onChange={(e) => setPortfolioData({ ...portfolioData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                placeholder="my-portfolio"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Template</FormLabel>
              <FormSelect
                value={portfolioData.templateId}
                onChange={(e) => setPortfolioData({ ...portfolioData, templateId: e.target.value })}
              >
                <option value="">Select a template</option>
                {templates.map(template => (
                  <option key={template._id} value={template._id}>
                    {template.name}
                  </option>
                ))}
              </FormSelect>
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Theme</FormLabel>
              <FormSelect
                value={portfolioData.themeId}
                onChange={(e) => setPortfolioData({ ...portfolioData, themeId: e.target.value })}
              >
                <option value="">Select a theme</option>
                {themes.map(theme => (
                  <option key={theme._id} value={theme._id}>
                    {theme.name}
                  </option>
                ))}
              </FormSelect>
            </FormGroup>
          </FormGrid>

          <SectionTitle>Header</SectionTitle>
          <FormGrid>
            <FormGroup>
              <FormLabel>Logo URL</FormLabel>
              <FormInput
                type="url"
                value={portfolioData.header.logo}
                onChange={(e) => updateHeader('logo', e.target.value)}
                placeholder="https://example.com/logo.png"
              />
            </FormGroup>
          </FormGrid>

          <SectionTitle>Hero Section</SectionTitle>
          <FormGrid>
            <FormGroup>
              <FormLabel>Title</FormLabel>
              <FormInput
                type="text"
                value={portfolioData.hero.title}
                onChange={(e) => updateHero('title', e.target.value)}
                placeholder="Welcome to My Portfolio"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Subtitle</FormLabel>
              <FormInput
                type="text"
                value={portfolioData.hero.subtitle}
                onChange={(e) => updateHero('subtitle', e.target.value)}
                placeholder="Professional Developer & Designer"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Description</FormLabel>
              <FormTextarea
                rows="3"
                value={portfolioData.hero.description}
                onChange={(e) => updateHero('description', e.target.value)}
                placeholder="A brief introduction about yourself and what you do..."
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>CTA Text</FormLabel>
              <FormInput
                type="text"
                value={portfolioData.hero.ctaText}
                onChange={(e) => updateHero('ctaText', e.target.value)}
                placeholder="View My Work"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>CTA URL</FormLabel>
              <FormInput
                type="url"
                value={portfolioData.hero.ctaUrl}
                onChange={(e) => updateHero('ctaUrl', e.target.value)}
                placeholder="https://example.com"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Background Image</FormLabel>
              <FormInput
                type="url"
                value={portfolioData.hero.backgroundImage}
                onChange={(e) => updateHero('backgroundImage', e.target.value)}
                placeholder="https://example.com/background.jpg"
              />
            </FormGroup>
          </FormGrid>

          <SectionTitle>About Section</SectionTitle>
          <FormGrid>
            <FormGroup>
              <FormLabel>Title</FormLabel>
              <FormInput
                type="text"
                value={portfolioData.about.title}
                onChange={(e) => updateAbout('title', e.target.value)}
                placeholder="About Me"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Image URL</FormLabel>
              <FormInput
                type="url"
                value={portfolioData.about.image}
                onChange={(e) => updateAbout('image', e.target.value)}
                placeholder="https://example.com/profile.jpg"
              />
            </FormGroup>
          </FormGrid>
          
          <FormGroup>
            <FormLabel>Content</FormLabel>
            <FormTextarea
              rows="5"
              value={portfolioData.about.content}
              onChange={(e) => updateAbout('content', e.target.value)}
              placeholder="Tell visitors more about yourself, your background, and your expertise..."
            />
          </FormGroup>

          <SectionTitle>
            Services
            <SectionActions>
              <Button className="btn-primary" onClick={addService}>Add</Button>
            </SectionActions>
          </SectionTitle>
          
          <ItemList>
            {portfolioData.services.map((service, index) => (
              <ItemCard key={service.id}>
                <FormGrid>
                  <FormGroup>
                    <FormLabel>Title</FormLabel>
                    <FormInput
                      type="text"
                      value={service.title}
                      onChange={(e) => updateService(index, 'title', e.target.value)}
                      placeholder="Web Development"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Icon</FormLabel>
                    <FormInput
                      type="text"
                      value={service.icon}
                      onChange={(e) => updateService(index, 'icon', e.target.value)}
                      placeholder="fa-code"
                    />
                  </FormGroup>
                </FormGrid>
                
                <FormGroup>
                  <FormLabel>Description</FormLabel>
                  <FormTextarea
                    rows="3"
                    value={service.description}
                    onChange={(e) => updateService(index, 'description', e.target.value)}
                    placeholder="Describe the service you offer..."
                  />
                </FormGroup>
                
                <SectionActions>
                  <Button 
                    className="btn-danger" 
                    onClick={() => removeService(index)}
                  >
                    Remove
                  </Button>
                </SectionActions>
              </ItemCard>
            ))}
          </ItemList>

          <SectionTitle>
            Projects
            <SectionActions>
              <Button className="btn-primary" onClick={addProject}>Add</Button>
            </SectionActions>
          </SectionTitle>
          
          <ItemList>
            {portfolioData.projects.map((project, index) => (
              <ItemCard key={project.id}>
                <FormGrid>
                  <FormGroup>
                    <FormLabel>Title</FormLabel>
                    <FormInput
                      type="text"
                      value={project.title}
                      onChange={(e) => updateProject(index, 'title', e.target.value)}
                      placeholder="Project Name"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Category</FormLabel>
                    <FormInput
                      type="text"
                      value={project.category}
                      onChange={(e) => updateProject(index, 'category', e.target.value)}
                      placeholder="Web Development"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Technologies</FormLabel>
                    <FormInput
                      type="text"
                      value={project.technologies?.join(', ') || ''}
                      onChange={(e) => updateProject(index, 'technologies', e.target.value.split(', '))}
                      placeholder="React, Node.js, MongoDB"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Start Date</FormLabel>
                    <FormInput
                      type="date"
                      value={project.startDate}
                      onChange={(e) => updateProject(index, 'startDate', e.target.value)}
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>End Date</FormLabel>
                    <FormInput
                      type="date"
                      value={project.endDate}
                      onChange={(e) => updateProject(index, 'endDate', e.target.value)}
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Project URL</FormLabel>
                    <FormInput
                      type="url"
                      value={project.url}
                      onChange={(e) => updateProject(index, 'url', e.target.value)}
                      placeholder="https://project-url.com"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>GitHub URL</FormLabel>
                    <FormInput
                      type="url"
                      value={project.githubUrl}
                      onChange={(e) => updateProject(index, 'githubUrl', e.target.value)}
                      placeholder="https://github.com/project"
                    />
                  </FormGroup>
                </FormGrid>
                
                <FormGroup>
                  <FormLabel>Description</FormLabel>
                  <FormTextarea
                    rows="3"
                    value={project.description}
                    onChange={(e) => updateProject(index, 'description', e.target.value)}
                    placeholder="Describe the project, your role, and key achievements..."
                  />
                </FormGroup>
                
                <FormGroup>
                  <label>
                    <input
                      type="checkbox"
                      checked={project.featured}
                      onChange={(e) => updateProject(index, 'featured', e.target.checked)}
                    /> Featured Project
                  </label>
                </FormGroup>
                
                <SectionActions>
                  <Button 
                    className="btn-danger" 
                    onClick={() => removeProject(index)}
                  >
                    Remove
                  </Button>
                </SectionActions>
              </ItemCard>
            ))}
          </ItemList>

          <SectionTitle>
            Testimonials
            <SectionActions>
              <Button className="btn-primary" onClick={addTestimonial}>Add</Button>
            </SectionActions>
          </SectionTitle>
          
          <ItemList>
            {portfolioData.testimonials.map((testimonial, index) => (
              <ItemCard key={testimonial.id}>
                <FormGrid>
                  <FormGroup>
                    <FormLabel>Name</FormLabel>
                    <FormInput
                      type="text"
                      value={testimonial.name}
                      onChange={(e) => updateTestimonial(index, 'name', e.target.value)}
                      placeholder="John Doe"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Company</FormLabel>
                    <FormInput
                      type="text"
                      value={testimonial.company}
                      onChange={(e) => updateTestimonial(index, 'company', e.target.value)}
                      placeholder="ABC Company"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Rating</FormLabel>
                    <FormSelect
                      value={testimonial.rating}
                      onChange={(e) => updateTestimonial(index, 'rating', parseInt(e.target.value))}
                    >
                      {[1, 2, 3, 4, 5].map(rating => (
                        <option key={rating} value={rating}>{rating} Star{rating !== 1 ? 's' : ''}</option>
                      ))}
                    </FormSelect>
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Date</FormLabel>
                    <FormInput
                      type="date"
                      value={testimonial.date}
                      onChange={(e) => updateTestimonial(index, 'date', e.target.value)}
                    />
                  </FormGroup>
                </FormGrid>
                
                <FormGroup>
                  <FormLabel>Content</FormLabel>
                  <FormTextarea
                    rows="3"
                    value={testimonial.content}
                    onChange={(e) => updateTestimonial(index, 'content', e.target.value)}
                    placeholder="What did the client say about working with you?"
                  />
                </FormGroup>
                
                <SectionActions>
                  <Button 
                    className="btn-danger" 
                    onClick={() => removeTestimonial(index)}
                  >
                    Remove
                  </Button>
                </SectionActions>
              </ItemCard>
            ))}
          </ItemList>

          <SectionTitle>Contact Information</SectionTitle>
          <FormGrid>
            <FormGroup>
              <FormLabel>Email</FormLabel>
              <FormInput
                type="email"
                value={portfolioData.contact.email}
                onChange={(e) => updateContact('email', e.target.value)}
                placeholder="contact@example.com"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Phone</FormLabel>
              <FormInput
                type="tel"
                value={portfolioData.contact.phone}
                onChange={(e) => updateContact('phone', e.target.value)}
                placeholder="(123) 456-7890"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Address</FormLabel>
              <FormTextarea
                rows="2"
                value={portfolioData.contact.address}
                onChange={(e) => updateContact('address', e.target.value)}
                placeholder="123 Main St, City, State 12345"
              />
            </FormGroup>
          </FormGrid>
        </EditorSection>

        <SidebarSection>
          <SectionTitle>Portfolio Preview</SectionTitle>
          <PortfolioPreview>
            <header>
              <h1>{portfolioData.title || 'Portfolio Title'}</h1>
              {portfolioData.header.logo && <img src={portfolioData.header.logo} alt="Logo" />}
            </header>
            
            <section className="hero">
              <h2>{portfolioData.hero.title || 'Hero Title'}</h2>
              <h3>{portfolioData.hero.subtitle || 'Hero Subtitle'}</h3>
              <p>{portfolioData.hero.description}</p>
              {portfolioData.hero.ctaText && (
                <a href={portfolioData.hero.ctaUrl || '#'}>{portfolioData.hero.ctaText}</a>
              )}
            </section>
            
            {portfolioData.about.content && (
              <section className="about">
                <h2>{portfolioData.about.title || 'About'}</h2>
                {portfolioData.about.image && <img src={portfolioData.about.image} alt="About" />}
                <p>{portfolioData.about.content}</p>
              </section>
            )}
            
            {portfolioData.services.length > 0 && (
              <section className="services">
                <h2>Services</h2>
                {portfolioData.services.map((service, index) => (
                  <div key={index}>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                  </div>
                ))}
              </section>
            )}
            
            {portfolioData.projects.length > 0 && (
              <section className="projects">
                <h2>Projects</h2>
                {portfolioData.projects.map((project, index) => (
                  <div key={index}>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <p>Technologies: {project.technologies?.join(', ') || ''}</p>
                    {project.url && <a href={project.url}>View Project</a>}
                    {project.githubUrl && <a href={project.githubUrl}>GitHub</a>}
                  </div>
                ))}
              </section>
            )}
            
            {portfolioData.testimonials.length > 0 && (
              <section className="testimonials">
                <h2>Testimonials</h2>
                {portfolioData.testimonials.map((testimonial, index) => (
                  <div key={index}>
                    <h3>{testimonial.name} {testimonial.company && ` - ${testimonial.company}`}</h3>
                    <p>{testimonial.content}</p>
                    <p>Rating: {testimonial.rating}/5</p>
                  </div>
                ))}
              </section>
            )}
            
            <section className="contact">
              <h2>Contact</h2>
              {portfolioData.contact.email && <p>Email: {portfolioData.contact.email}</p>}
              {portfolioData.contact.phone && <p>Phone: {portfolioData.contact.phone}</p>}
              {portfolioData.contact.address && <p>Address: {portfolioData.contact.address}</p>}
            </section>
          </PortfolioPreview>
        </SidebarSection>
      </BuilderContent>
    </PortfolioBuilderContainer>
  );
};

export default PortfolioBuilder;