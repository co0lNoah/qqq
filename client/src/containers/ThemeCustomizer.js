import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import styled from 'styled-components';
import { HexColorPicker } from 'react-colorful';

const ThemeCustomizerContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const CustomizerHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const CustomizerTitle = styled.h1`
  font-size: 1.5rem;
  color: #333;
  margin: 0;
`;

const ThemeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
`;

const ThemeCard = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-5px);
  }
`;

const ThemePreview = styled.div`
  height: 150px;
  border-radius: 4px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
`;

const ThemeName = styled.h3`
  margin: 0 0 0.5rem 0;
  color: #333;
`;

const ThemeActions = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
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

const FormSection = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  margin-bottom: 2rem;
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

const ColorPickerContainer = styled.div`
  margin-bottom: 1.5rem;
`;

const ColorPickerLabel = styled.div`
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #555;
`;

const ColorPickerWrapper = styled.div`
  margin-top: 0.5rem;
`;

const ThemeCustomizer = () => {
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [themeForm, setThemeForm] = useState({
    name: '',
    description: '',
    colors: {
      primary: '#2563eb',
      secondary: '#64748b',
      accent: '#f59e0b',
      background: '#ffffff',
      text: '#1e293b',
      textSecondary: '#64748b'
    },
    typography: {
      fontFamily: 'Arial, sans-serif',
      fontSize: {
        base: '16px',
        heading: '24px',
        subheading: '20px'
      }
    },
    spacing: {
      small: '8px',
      medium: '16px',
      large: '24px'
    },
    borderRadius: '4px'
  });

  const queryClient = useQueryClient();

  const { data: themes = [], isLoading } = useQuery(
    'themes',
    () => axios.get('/api/themes').then(res => res.data.themes)
  );

  const createThemeMutation = useMutation(
    (data) => axios.post('/api/themes', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('themes');
        resetForm();
      }
    }
  );

  const updateThemeMutation = useMutation(
    (data) => axios.put(`/api/themes/${selectedTheme._id}`, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('themes');
        setSelectedTheme(null);
        resetForm();
      }
    }
  );

  const deleteThemeMutation = useMutation(
    (themeId) => axios.delete(`/api/themes/${themeId}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('themes');
        if (selectedTheme && selectedTheme._id === themeId) {
          setSelectedTheme(null);
          resetForm();
        }
      }
    }
  );

  const handleCreateTheme = () => {
    createThemeMutation.mutate(themeForm);
  };

  const handleUpdateTheme = () => {
    if (selectedTheme) {
      updateThemeMutation.mutate(themeForm);
    }
  };

  const handleDeleteTheme = (themeId) => {
    if (window.confirm('Are you sure you want to delete this theme?')) {
      deleteThemeMutation.mutate(themeId);
    }
  };

  const handleThemeSelect = (theme) => {
    setSelectedTheme(theme);
    setThemeForm({
      name: theme.name,
      description: theme.description,
      colors: theme.colors,
      typography: theme.typography,
      spacing: theme.spacing,
      borderRadius: theme.borderRadius
    });
  };

  const resetForm = () => {
    setThemeForm({
      name: '',
      description: '',
      colors: {
        primary: '#2563eb',
        secondary: '#64748b',
        accent: '#f59e0b',
        background: '#ffffff',
        text: '#1e293b',
        textSecondary: '#64748b'
      },
      typography: {
        fontFamily: 'Arial, sans-serif',
        fontSize: {
          base: '16px',
          heading: '24px',
          subheading: '20px'
        }
      },
      spacing: {
        small: '8px',
        medium: '16px',
        large: '24px'
      },
      borderRadius: '4px'
    });
    setSelectedTheme(null);
  };

  const updateColor = (colorType, color) => {
    setThemeForm({
      ...themeForm,
      colors: {
        ...themeForm.colors,
        [colorType]: color
      }
    });
  };

  if (isLoading) {
    return <div className="loading">Loading themes...</div>;
  }

  return (
    <ThemeCustomizerContainer>
      <CustomizerHeader>
        <CustomizerTitle>Theme Customizer</CustomizerTitle>
      </CustomizerHeader>

      <FormSection>
        <h2>{selectedTheme ? 'Edit Theme' : 'Create New Theme'}</h2>
        
        <FormGrid>
          <FormGroup>
            <FormLabel>Name</FormLabel>
            <FormInput
              type="text"
              value={themeForm.name}
              onChange={(e) => setThemeForm({ ...themeForm, name: e.target.value })}
              placeholder="Theme name"
            />
          </FormGroup>
          
          <FormGroup>
            <FormLabel>Description</FormLabel>
            <FormInput
              type="text"
              value={themeForm.description}
              onChange={(e) => setThemeForm({ ...themeForm, description: e.target.value })}
              placeholder="Theme description"
            />
          </FormGroup>
        </FormGrid>

        <FormGrid>
          <ColorPickerContainer>
            <ColorPickerLabel>Primary Color</ColorPickerLabel>
            <ColorPickerWrapper>
              <HexColorPicker 
                color={themeForm.colors.primary} 
                onChange={(color) => updateColor('primary', color)} 
              />
              <FormInput
                type="text"
                value={themeForm.colors.primary}
                onChange={(e) => updateColor('primary', e.target.value)}
                style={{ marginTop: '10px' }}
              />
            </ColorPickerWrapper>
          </ColorPickerContainer>

          <ColorPickerContainer>
            <ColorPickerLabel>Secondary Color</ColorPickerLabel>
            <ColorPickerWrapper>
              <HexColorPicker 
                color={themeForm.colors.secondary} 
                onChange={(color) => updateColor('secondary', color)} 
              />
              <FormInput
                type="text"
                value={themeForm.colors.secondary}
                onChange={(e) => updateColor('secondary', e.target.value)}
                style={{ marginTop: '10px' }}
              />
            </ColorPickerWrapper>
          </ColorPickerContainer>

          <ColorPickerContainer>
            <ColorPickerLabel>Accent Color</ColorPickerLabel>
            <ColorPickerWrapper>
              <HexColorPicker 
                color={themeForm.colors.accent} 
                onChange={(color) => updateColor('accent', color)} 
              />
              <FormInput
                type="text"
                value={themeForm.colors.accent}
                onChange={(e) => updateColor('accent', e.target.value)}
                style={{ marginTop: '10px' }}
              />
            </ColorPickerWrapper>
          </ColorPickerContainer>

          <ColorPickerContainer>
            <ColorPickerLabel>Background Color</ColorPickerLabel>
            <ColorPickerWrapper>
              <HexColorPicker 
                color={themeForm.colors.background} 
                onChange={(color) => updateColor('background', color)} 
              />
              <FormInput
                type="text"
                value={themeForm.colors.background}
                onChange={(e) => updateColor('background', e.target.value)}
                style={{ marginTop: '10px' }}
              />
            </ColorPickerWrapper>
          </ColorPickerContainer>

          <ColorPickerContainer>
            <ColorPickerLabel>Text Color</ColorPickerLabel>
            <ColorPickerWrapper>
              <HexColorPicker 
                color={themeForm.colors.text} 
                onChange={(color) => updateColor('text', color)} 
              />
              <FormInput
                type="text"
                value={themeForm.colors.text}
                onChange={(e) => updateColor('text', e.target.value)}
                style={{ marginTop: '10px' }}
              />
            </ColorPickerWrapper>
          </ColorPickerContainer>

          <ColorPickerContainer>
            <ColorPickerLabel>Secondary Text Color</ColorPickerLabel>
            <ColorPickerWrapper>
              <HexColorPicker 
                color={themeForm.colors.textSecondary} 
                onChange={(color) => updateColor('textSecondary', color)} 
              />
              <FormInput
                type="text"
                value={themeForm.colors.textSecondary}
                onChange={(e) => updateColor('textSecondary', e.target.value)}
                style={{ marginTop: '10px' }}
              />
            </ColorPickerWrapper>
          </ColorPickerContainer>
        </FormGrid>

        <FormGrid>
          <FormGroup>
            <FormLabel>Font Family</FormLabel>
            <FormInput
              type="text"
              value={themeForm.typography.fontFamily}
              onChange={(e) => setThemeForm({
                ...themeForm,
                typography: {
                  ...themeForm.typography,
                  fontFamily: e.target.value
                }
              })}
              placeholder="Arial, sans-serif"
            />
          </FormGroup>

          <FormGroup>
            <FormLabel>Base Font Size</FormLabel>
            <FormInput
              type="text"
              value={themeForm.typography.fontSize.base}
              onChange={(e) => setThemeForm({
                ...themeForm,
                typography: {
                  ...themeForm.typography,
                  fontSize: {
                    ...themeForm.typography.fontSize,
                    base: e.target.value
                  }
                }
              })}
              placeholder="16px"
            />
          </FormGroup>

          <FormGroup>
            <FormLabel>Heading Font Size</FormLabel>
            <FormInput
              type="text"
              value={themeForm.typography.fontSize.heading}
              onChange={(e) => setThemeForm({
                ...themeForm,
                typography: {
                  ...themeForm.typography,
                  fontSize: {
                    ...themeForm.typography.fontSize,
                    heading: e.target.value
                  }
                }
              })}
              placeholder="24px"
            />
          </FormGroup>

          <FormGroup>
            <FormLabel>Border Radius</FormLabel>
            <FormInput
              type="text"
              value={themeForm.borderRadius}
              onChange={(e) => setThemeForm({
                ...themeForm,
                borderRadius: e.target.value
              })}
              placeholder="4px"
            />
          </FormGroup>
        </FormGrid>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <Button 
            className="btn-primary" 
            onClick={selectedTheme ? handleUpdateTheme : handleCreateTheme}
          >
            {selectedTheme ? 'Update Theme' : 'Create Theme'}
          </Button>
          
          {selectedTheme && (
            <Button 
              className="btn-secondary" 
              onClick={resetForm}
            >
              Cancel
            </Button>
          )}
        </div>
      </FormSection>

      <h2>Available Themes</h2>
      <ThemeGrid>
        {themes.map(theme => (
          <ThemeCard key={theme._id}>
            <ThemePreview 
              style={{ 
                background: theme.colors.background,
                color: theme.colors.text
              }}
            >
              🎨
            </ThemePreview>
            <ThemeName>{theme.name}</ThemeName>
            <p>{theme.description}</p>
            <div style={{ 
              display: 'flex', 
              gap: '4px', 
              marginBottom: '1rem' 
            }}>
              <div 
                style={{ 
                  width: '20px', 
                  height: '20px', 
                  backgroundColor: theme.colors.primary, 
                  borderRadius: '2px' 
                }} 
              />
              <div 
                style={{ 
                  width: '20px', 
                  height: '20px', 
                  backgroundColor: theme.colors.secondary, 
                  borderRadius: '2px' 
                }} 
              />
              <div 
                style={{ 
                  width: '20px', 
                  height: '20px', 
                  backgroundColor: theme.colors.accent, 
                  borderRadius: '2px' 
                }} 
              />
            </div>
            <ThemeActions>
              <Button 
                className="btn-primary" 
                onClick={() => handleThemeSelect(theme)}
              >
                Edit
              </Button>
              <Button 
                className="btn-danger" 
                onClick={() => handleDeleteTheme(theme._id)}
              >
                Delete
              </Button>
            </ThemeActions>
          </ThemeCard>
        ))}
      </ThemeGrid>
    </ThemeCustomizerContainer>
  );
};

export default ThemeCustomizer;