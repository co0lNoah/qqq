import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import styled from 'styled-components';

const ResumeBuilderContainer = styled.div`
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

const ResumePreview = styled.div`
  margin-top: 2rem;
  padding: 2rem;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const ResumeBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [resumeData, setResumeData] = useState({
    title: '',
    templateId: '',
    themeId: '',
    contactInfo: {
      fullName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      website: '',
      linkedin: '',
      github: '',
      twitter: ''
    },
    summary: '',
    experiences: [],
    education: [],
    skills: [],
    projects: [],
    customSections: []
  });

  // Fetch resume if editing existing
  const { data: existingResume, isLoading } = useQuery(
    ['resume', id],
    () => axios.get(`/api/resumes/${id}`).then(res => res.data.resume),
    {
      enabled: !!id,
      onSuccess: (data) => {
        setResumeData(data);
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
  const createResumeMutation = useMutation(
    (data) => axios.post('/api/resumes', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('userResumes');
        navigate('/dashboard');
      }
    }
  );

  const updateResumeMutation = useMutation(
    (data) => axios.put(`/api/resumes/${id}`, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['resume', id]);
        queryClient.invalidateQueries('userResumes');
      }
    }
  );

  const exportResumeMutation = useMutation(
    (resumeId) => axios.get(`/api/resumes/${resumeId}/export/pdf`, { 
      responseType: 'blob' 
    }),
    {
      onSuccess: (response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${resumeData.title || 'resume'}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    }
  );

  const handleSave = () => {
    if (id) {
      updateResumeMutation.mutate(resumeData);
    } else {
      createResumeMutation.mutate(resumeData);
    }
  };

  const handleExport = () => {
    if (id) {
      exportResumeMutation.mutate(id);
    }
  };

  const updateContactInfo = (field, value) => {
    setResumeData({
      ...resumeData,
      contactInfo: {
        ...resumeData.contactInfo,
        [field]: value
      }
    });
  };

  const addExperience = () => {
    setResumeData({
      ...resumeData,
      experiences: [
        ...resumeData.experiences,
        {
          id: Date.now().toString(),
          company: '',
          position: '',
          startDate: '',
          endDate: '',
          description: '',
          currentlyWorking: false
        }
      ]
    });
  };

  const updateExperience = (index, field, value) => {
    const newExperiences = [...resumeData.experiences];
    newExperiences[index] = { ...newExperiences[index], [field]: value };
    setResumeData({ ...resumeData, experiences: newExperiences });
  };

  const removeExperience = (index) => {
    const newExperiences = [...resumeData.experiences];
    newExperiences.splice(index, 1);
    setResumeData({ ...resumeData, experiences: newExperiences });
  };

  const addEducation = () => {
    setResumeData({
      ...resumeData,
      education: [
        ...resumeData.education,
        {
          id: Date.now().toString(),
          institution: '',
          degree: '',
          fieldOfStudy: '',
          startDate: '',
          endDate: '',
          description: '',
          gpa: ''
        }
      ]
    });
  };

  const updateEducation = (index, field, value) => {
    const newEducation = [...resumeData.education];
    newEducation[index] = { ...newEducation[index], [field]: value };
    setResumeData({ ...resumeData, education: newEducation });
  };

  const removeEducation = (index) => {
    const newEducation = [...resumeData.education];
    newEducation.splice(index, 1);
    setResumeData({ ...resumeData, education: newEducation });
  };

  const addSkill = () => {
    setResumeData({
      ...resumeData,
      skills: [
        ...resumeData.skills,
        {
          id: Date.now().toString(),
          name: '',
          level: 'intermediate',
          category: ''
        }
      ]
    });
  };

  const updateSkill = (index, field, value) => {
    const newSkills = [...resumeData.skills];
    newSkills[index] = { ...newSkills[index], [field]: value };
    setResumeData({ ...resumeData, skills: newSkills });
  };

  const removeSkill = (index) => {
    const newSkills = [...resumeData.skills];
    newSkills.splice(index, 1);
    setResumeData({ ...resumeData, skills: newSkills });
  };

  const addProject = () => {
    setResumeData({
      ...resumeData,
      projects: [
        ...resumeData.projects,
        {
          id: Date.now().toString(),
          title: '',
          description: '',
          technologies: [],
          startDate: '',
          endDate: '',
          url: '',
          githubUrl: ''
        }
      ]
    });
  };

  const updateProject = (index, field, value) => {
    const newProjects = [...resumeData.projects];
    newProjects[index] = { ...newProjects[index], [field]: value };
    setResumeData({ ...resumeData, projects: newProjects });
  };

  const removeProject = (index) => {
    const newProjects = [...resumeData.projects];
    newProjects.splice(index, 1);
    setResumeData({ ...resumeData, projects: newProjects });
  };

  if (isLoading) {
    return <div className="loading">Loading resume...</div>;
  }

  return (
    <ResumeBuilderContainer>
      <BuilderHeader>
        <BuilderTitle>{id ? 'Edit Resume' : 'Create New Resume'}</BuilderTitle>
        <ButtonGroup>
          <Button className="btn-secondary" onClick={() => navigate('/dashboard')}>
            Cancel
          </Button>
          <Button className="btn-primary" onClick={handleSave}>
            {createResumeMutation.isLoading || updateResumeMutation.isLoading ? 'Saving...' : 'Save'}
          </Button>
          {id && (
            <Button className="btn-success" onClick={handleExport}>
              {exportResumeMutation.isLoading ? 'Exporting...' : 'Export to PDF'}
            </Button>
          )}
        </ButtonGroup>
      </BuilderHeader>

      <BuilderContent>
        <EditorSection>
          <SectionTitle>Resume Details</SectionTitle>
          
          <FormGrid>
            <FormGroup>
              <FormLabel>Title</FormLabel>
              <FormInput
                type="text"
                value={resumeData.title}
                onChange={(e) => setResumeData({ ...resumeData, title: e.target.value })}
                placeholder="My Professional Resume"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Template</FormLabel>
              <FormSelect
                value={resumeData.templateId}
                onChange={(e) => setResumeData({ ...resumeData, templateId: e.target.value })}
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
                value={resumeData.themeId}
                onChange={(e) => setResumeData({ ...resumeData, themeId: e.target.value })}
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

          <SectionTitle>Contact Information</SectionTitle>
          <FormGrid>
            <FormGroup>
              <FormLabel>Full Name</FormLabel>
              <FormInput
                type="text"
                value={resumeData.contactInfo.fullName}
                onChange={(e) => updateContactInfo('fullName', e.target.value)}
                placeholder="John Doe"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Email</FormLabel>
              <FormInput
                type="email"
                value={resumeData.contactInfo.email}
                onChange={(e) => updateContactInfo('email', e.target.value)}
                placeholder="john@example.com"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Phone</FormLabel>
              <FormInput
                type="tel"
                value={resumeData.contactInfo.phone}
                onChange={(e) => updateContactInfo('phone', e.target.value)}
                placeholder="(123) 456-7890"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Address</FormLabel>
              <FormInput
                type="text"
                value={resumeData.contactInfo.address}
                onChange={(e) => updateContactInfo('address', e.target.value)}
                placeholder="123 Main St"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>City</FormLabel>
              <FormInput
                type="text"
                value={resumeData.contactInfo.city}
                onChange={(e) => updateContactInfo('city', e.target.value)}
                placeholder="New York"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>State</FormLabel>
              <FormInput
                type="text"
                value={resumeData.contactInfo.state}
                onChange={(e) => updateContactInfo('state', e.target.value)}
                placeholder="NY"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Website</FormLabel>
              <FormInput
                type="url"
                value={resumeData.contactInfo.website}
                onChange={(e) => updateContactInfo('website', e.target.value)}
                placeholder="https://johndoe.com"
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>LinkedIn</FormLabel>
              <FormInput
                type="url"
                value={resumeData.contactInfo.linkedin}
                onChange={(e) => updateContactInfo('linkedin', e.target.value)}
                placeholder="https://linkedin.com/in/johndoe"
              />
            </FormGroup>
          </FormGrid>

          <SectionTitle>Professional Summary</SectionTitle>
          <FormGroup>
            <FormTextarea
              rows="4"
              value={resumeData.summary}
              onChange={(e) => setResumeData({ ...resumeData, summary: e.target.value })}
              placeholder="Write a brief summary of your professional background and key qualifications..."
            />
          </FormGroup>

          <SectionTitle>
            Experience
            <SectionActions>
              <Button className="btn-primary" onClick={addExperience}>Add</Button>
            </SectionActions>
          </SectionTitle>
          
          <ItemList>
            {resumeData.experiences.map((exp, index) => (
              <ItemCard key={exp.id}>
                <FormGrid>
                  <FormGroup>
                    <FormLabel>Company</FormLabel>
                    <FormInput
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExperience(index, 'company', e.target.value)}
                      placeholder="Company Name"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Position</FormLabel>
                    <FormInput
                      type="text"
                      value={exp.position}
                      onChange={(e) => updateExperience(index, 'position', e.target.value)}
                      placeholder="Job Title"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Start Date</FormLabel>
                    <FormInput
                      type="date"
                      value={exp.startDate}
                      onChange={(e) => updateExperience(index, 'startDate', e.target.value)}
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>End Date</FormLabel>
                    <FormInput
                      type="date"
                      value={exp.endDate}
                      onChange={(e) => updateExperience(index, 'endDate', e.target.value)}
                      disabled={exp.currentlyWorking}
                    />
                    <label>
                      <input
                        type="checkbox"
                        checked={exp.currentlyWorking}
                        onChange={(e) => {
                          updateExperience(index, 'currentlyWorking', e.target.checked);
                          if (e.target.checked) {
                            updateExperience(index, 'endDate', '');
                          }
                        }}
                      /> Currently Working
                    </label>
                  </FormGroup>
                </FormGrid>
                
                <FormGroup>
                  <FormLabel>Description</FormLabel>
                  <FormTextarea
                    rows="3"
                    value={exp.description}
                    onChange={(e) => updateExperience(index, 'description', e.target.value)}
                    placeholder="Describe your responsibilities and achievements..."
                  />
                </FormGroup>
                
                <SectionActions>
                  <Button 
                    className="btn-danger" 
                    onClick={() => removeExperience(index)}
                  >
                    Remove
                  </Button>
                </SectionActions>
              </ItemCard>
            ))}
          </ItemList>

          <SectionTitle>
            Education
            <SectionActions>
              <Button className="btn-primary" onClick={addEducation}>Add</Button>
            </SectionActions>
          </SectionTitle>
          
          <ItemList>
            {resumeData.education.map((edu, index) => (
              <ItemCard key={edu.id}>
                <FormGrid>
                  <FormGroup>
                    <FormLabel>Institution</FormLabel>
                    <FormInput
                      type="text"
                      value={edu.institution}
                      onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                      placeholder="University Name"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Degree</FormLabel>
                    <FormInput
                      type="text"
                      value={edu.degree}
                      onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                      placeholder="Bachelor of Science"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Field of Study</FormLabel>
                    <FormInput
                      type="text"
                      value={edu.fieldOfStudy}
                      onChange={(e) => updateEducation(index, 'fieldOfStudy', e.target.value)}
                      placeholder="Computer Science"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Start Date</FormLabel>
                    <FormInput
                      type="date"
                      value={edu.startDate}
                      onChange={(e) => updateEducation(index, 'startDate', e.target.value)}
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>End Date</FormLabel>
                    <FormInput
                      type="date"
                      value={edu.endDate}
                      onChange={(e) => updateEducation(index, 'endDate', e.target.value)}
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>GPA</FormLabel>
                    <FormInput
                      type="text"
                      value={edu.gpa}
                      onChange={(e) => updateEducation(index, 'gpa', e.target.value)}
                      placeholder="3.8/4.0"
                    />
                  </FormGroup>
                </FormGrid>
                
                <FormGroup>
                  <FormLabel>Description</FormLabel>
                  <FormTextarea
                    rows="2"
                    value={edu.description}
                    onChange={(e) => updateEducation(index, 'description', e.target.value)}
                    placeholder="Additional details about your education..."
                  />
                </FormGroup>
                
                <SectionActions>
                  <Button 
                    className="btn-danger" 
                    onClick={() => removeEducation(index)}
                  >
                    Remove
                  </Button>
                </SectionActions>
              </ItemCard>
            ))}
          </ItemList>

          <SectionTitle>
            Skills
            <SectionActions>
              <Button className="btn-primary" onClick={addSkill}>Add</Button>
            </SectionActions>
          </SectionTitle>
          
          <ItemList>
            {resumeData.skills.map((skill, index) => (
              <ItemCard key={skill.id}>
                <FormGrid>
                  <FormGroup>
                    <FormLabel>Skill Name</FormLabel>
                    <FormInput
                      type="text"
                      value={skill.name}
                      onChange={(e) => updateSkill(index, 'name', e.target.value)}
                      placeholder="JavaScript"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Level</FormLabel>
                    <FormSelect
                      value={skill.level}
                      onChange={(e) => updateSkill(index, 'level', e.target.value)}
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="expert">Expert</option>
                    </FormSelect>
                  </FormGroup>
                  
                  <FormGroup>
                    <FormLabel>Category</FormLabel>
                    <FormInput
                      type="text"
                      value={skill.category}
                      onChange={(e) => updateSkill(index, 'category', e.target.value)}
                      placeholder="Programming Languages"
                    />
                  </FormGroup>
                </FormGrid>
                
                <SectionActions>
                  <Button 
                    className="btn-danger" 
                    onClick={() => removeSkill(index)}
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
            {resumeData.projects.map((project, index) => (
              <ItemCard key={project.id}>
                <FormGrid>
                  <FormGroup>
                    <FormLabel>Project Title</FormLabel>
                    <FormInput
                      type="text"
                      value={project.title}
                      onChange={(e) => updateProject(index, 'title', e.target.value)}
                      placeholder="Project Name"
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
        </EditorSection>

        <SidebarSection>
          <SectionTitle>Resume Preview</SectionTitle>
          <ResumePreview>
            <h3>{resumeData.contactInfo.fullName || 'Your Name'}</h3>
            <p>{resumeData.contactInfo.email} | {resumeData.contactInfo.phone}</p>
            <p>{resumeData.contactInfo.city}, {resumeData.contactInfo.state}</p>
            <p>{resumeData.contactInfo.website && `Website: ${resumeData.contactInfo.website}`}</p>
            
            {resumeData.summary && (
              <>
                <h4>Summary</h4>
                <p>{resumeData.summary}</p>
              </>
            )}
            
            {resumeData.experiences.length > 0 && (
              <>
                <h4>Experience</h4>
                {resumeData.experiences.map((exp, index) => (
                  <div key={index}>
                    <h5>{exp.position} at {exp.company}</h5>
                    <p>{exp.startDate} - {exp.endDate || (exp.currentlyWorking ? 'Present' : '')}</p>
                    <p>{exp.description}</p>
                  </div>
                ))}
              </>
            )}
            
            {resumeData.education.length > 0 && (
              <>
                <h4>Education</h4>
                {resumeData.education.map((edu, index) => (
                  <div key={index}>
                    <h5>{edu.degree} in {edu.fieldOfStudy}</h5>
                    <p>{edu.institution}</p>
                    <p>{edu.startDate} - {edu.endDate}</p>
                  </div>
                ))}
              </>
            )}
            
            {resumeData.skills.length > 0 && (
              <>
                <h4>Skills</h4>
                <p>{resumeData.skills.map(skill => skill.name).join(', ')}</p>
              </>
            )}
            
            {resumeData.projects.length > 0 && (
              <>
                <h4>Projects</h4>
                {resumeData.projects.map((project, index) => (
                  <div key={index}>
                    <h5>{project.title}</h5>
                    <p>{project.description}</p>
                    <p>Technologies: {project.technologies?.join(', ') || ''}</p>
                  </div>
                ))}
              </>
            )}
          </ResumePreview>
        </SidebarSection>
      </BuilderContent>
    </ResumeBuilderContainer>
  );
};

export default ResumeBuilder;