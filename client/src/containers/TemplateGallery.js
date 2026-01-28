import React, { useState } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import styled from 'styled-components';

const TemplateGalleryContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const GalleryHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const GalleryTitle = styled.h1`
  font-size: 1.5rem;
  color: #333;
  margin: 0;
`;

const FilterContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
`;

const FilterButton = styled.button`
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  background-color: ${props => props.active ? '#007bff' : 'white'};
  color: ${props => props.active ? 'white' : '#333'};
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: ${props => props.active ? '#0056b3' : '#f8f9fa'};
  }
`;

const TemplateGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
`;

const TemplateCard = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-5px);
  }
`;

const TemplateImage = styled.div`
  height: 200px;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
`;

const TemplateInfo = styled.div`
  padding: 1.5rem;
`;

const TemplateName = styled.h3`
  margin: 0 0 0.5rem 0;
  color: #333;
`;

const TemplateDescription = styled.p`
  color: #666;
  margin: 0 0 1rem 0;
  font-size: 0.9rem;
`;

const TemplateMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
`;

const TemplateCategory = styled.span`
  background-color: #e9ecef;
  color: #495057;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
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

const TemplateGallery = () => {
  const [filters, setFilters] = useState({
    category: 'all',
    type: 'all',
    search: ''
  });

  const { data: templates = [], isLoading } = useQuery(
    ['templates', filters],
    () => {
      const params = new URLSearchParams();
      if (filters.category !== 'all') params.append('category', filters.category);
      if (filters.type !== 'all') params.append('type', filters.type);
      if (filters.search) params.append('search', filters.search);
      
      return axios.get(`/api/templates?${params.toString()}`).then(res => res.data.templates);
    }
  );

  const handleFilterChange = (filterType, value) => {
    setFilters({
      ...filters,
      [filterType]: value
    });
  };

  const filteredTemplates = templates.filter(template => {
    if (filters.category !== 'all' && template.category !== filters.category) return false;
    if (filters.type !== 'all' && template.type !== filters.type) return false;
    if (filters.search && 
        !template.name.toLowerCase().includes(filters.search.toLowerCase()) &&
        !template.description.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    return true;
  });

  if (isLoading) {
    return <div className="loading">Loading templates...</div>;
  }

  return (
    <TemplateGalleryContainer>
      <GalleryHeader>
        <GalleryTitle>Template Gallery</GalleryTitle>
      </GalleryHeader>

      <FilterContainer>
        <FilterButton 
          active={filters.category === 'all'} 
          onClick={() => handleFilterChange('category', 'all')}
        >
          All Categories
        </FilterButton>
        <FilterButton 
          active={filters.category === 'resume'} 
          onClick={() => handleFilterChange('category', 'resume')}
        >
          Resume Templates
        </FilterButton>
        <FilterButton 
          active={filters.category === 'portfolio'} 
          onClick={() => handleFilterChange('category', 'portfolio')}
        >
          Portfolio Templates
        </FilterButton>
        
        <FilterButton 
          active={filters.type === 'all'} 
          onClick={() => handleFilterChange('type', 'all')}
        >
          All Types
        </FilterButton>
        <FilterButton 
          active={filters.type === 'resume'} 
          onClick={() => handleFilterChange('type', 'resume')}
        >
          Resume
        </FilterButton>
        <FilterButton 
          active={filters.type === 'portfolio'} 
          onClick={() => handleFilterChange('type', 'portfolio')}
        >
          Portfolio
        </FilterButton>
      </FilterContainer>

      <input
        type="text"
        placeholder="Search templates..."
        value={filters.search}
        onChange={(e) => handleFilterChange('search', e.target.value)}
        style={{
          width: '100%',
          padding: '0.75rem',
          marginBottom: '2rem',
          border: '1px solid #ddd',
          borderRadius: '4px',
          fontSize: '1rem'
        }}
      />

      <TemplateGrid>
        {filteredTemplates.map(template => (
          <TemplateCard key={template._id}>
            <TemplateImage>
              {template.thumbnail ? (
                <img src={template.thumbnail} alt={template.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                '📄' // Default icon if no thumbnail
              )}
            </TemplateImage>
            <TemplateInfo>
              <TemplateName>{template.name}</TemplateName>
              <TemplateDescription>{template.description}</TemplateDescription>
              <TemplateMeta>
                <TemplateCategory>{template.category}</TemplateCategory>
                <Button className="btn-primary">Use Template</Button>
              </TemplateMeta>
            </TemplateInfo>
          </TemplateCard>
        ))}
      </TemplateGrid>
    </TemplateGalleryContainer>
  );
};

export default TemplateGallery;