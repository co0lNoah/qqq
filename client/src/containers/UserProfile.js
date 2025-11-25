import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import styled from 'styled-components';

const ProfileContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const ProfileHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
`;

const ProfileAvatar = styled.div`
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background-color: #007bff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  font-weight: bold;
  margin-right: 1.5rem;
`;

const ProfileInfo = styled.div`
  flex: 1;
`;

const ProfileName = styled.h1`
  margin: 0 0 0.5rem 0;
  color: #333;
`;

const ProfileEmail = styled.p`
  color: #666;
  margin: 0;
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
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
  }
`;

const FormTextarea = styled.textarea`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
  }
`;

const Button = styled.button`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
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

const UserProfile = () => {
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    bio: '',
    socialLinks: []
  });

  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery(
    'userProfile',
    () => axios.get('/api/auth/profile').then(res => res.data.user),
    {
      onSuccess: (data) => {
        setProfileData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
          bio: data.bio || '',
          socialLinks: data.socialLinks || []
        });
      }
    }
  );

  const updateProfileMutation = useMutation(
    (data) => axios.put('/api/auth/profile', data),
    {
      onSuccess: (response) => {
        queryClient.setQueryData('userProfile', response.data.user);
        alert('Profile updated successfully!');
      },
      onError: (error) => {
        console.error('Update profile error:', error);
        alert('Failed to update profile');
      }
    }
  );

  const handleInputChange = (field, value) => {
    setProfileData({
      ...profileData,
      [field]: value
    });
  };

  const handleSocialLinkChange = (index, field, value) => {
    const newSocialLinks = [...profileData.socialLinks];
    newSocialLinks[index] = { ...newSocialLinks[index], [field]: value };
    setProfileData({
      ...profileData,
      socialLinks: newSocialLinks
    });
  };

  const addSocialLink = () => {
    setProfileData({
      ...profileData,
      socialLinks: [
        ...profileData.socialLinks,
        { platform: '', url: '' }
      ]
    });
  };

  const removeSocialLink = (index) => {
    const newSocialLinks = [...profileData.socialLinks];
    newSocialLinks.splice(index, 1);
    setProfileData({
      ...profileData,
      socialLinks: newSocialLinks
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfileMutation.mutate(profileData);
  };

  if (isLoading) {
    return <div className="loading">Loading profile...</div>;
  }

  return (
    <ProfileContainer>
      <ProfileHeader>
        <ProfileAvatar>
          {user?.firstName?.charAt(0) || 'U'}{user?.lastName?.charAt(0) || ''}
        </ProfileAvatar>
        <ProfileInfo>
          <ProfileName>{user?.firstName} {user?.lastName}</ProfileName>
          <ProfileEmail>{user?.email}</ProfileEmail>
        </ProfileInfo>
      </ProfileHeader>

      <FormSection>
        <h2>Personal Information</h2>
        <form onSubmit={handleSubmit}>
          <FormGrid>
            <FormGroup>
              <FormLabel>First Name</FormLabel>
              <FormInput
                type="text"
                value={profileData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                required
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Last Name</FormLabel>
              <FormInput
                type="text"
                value={profileData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                required
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Email</FormLabel>
              <FormInput
                type="email"
                value={profileData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                required
              />
            </FormGroup>
          </FormGrid>
          
          <FormGroup>
            <FormLabel>Bio</FormLabel>
            <FormTextarea
              rows="4"
              value={profileData.bio}
              onChange={(e) => handleInputChange('bio', e.target.value)}
              placeholder="Tell us about yourself..."
            />
          </FormGroup>
          
          <h3>Social Links</h3>
          {profileData.socialLinks.map((link, index) => (
            <FormGrid key={index}>
              <FormGroup>
                <FormLabel>Platform</FormLabel>
                <FormInput
                  type="text"
                  value={link.platform}
                  onChange={(e) => handleSocialLinkChange(index, 'platform', e.target.value)}
                  placeholder="e.g., LinkedIn, Twitter"
                />
              </FormGroup>
              
              <FormGroup>
                <FormLabel>URL</FormLabel>
                <FormInput
                  type="url"
                  value={link.url}
                  onChange={(e) => handleSocialLinkChange(index, 'url', e.target.value)}
                  placeholder="https://example.com"
                />
              </FormGroup>
              
              <FormGroup>
                <FormLabel>Action</FormLabel>
                <Button 
                  className="btn-danger" 
                  type="button"
                  onClick={() => removeSocialLink(index)}
                >
                  Remove
                </Button>
              </FormGroup>
            </FormGrid>
          ))}
          
          <Button 
            className="btn-secondary" 
            type="button"
            onClick={addSocialLink}
          >
            Add Social Link
          </Button>
          
          <div style={{ marginTop: '1.5rem' }}>
            <Button 
              className="btn-primary" 
              type="submit"
              disabled={updateProfileMutation.isLoading}
            >
              {updateProfileMutation.isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </FormSection>
    </ProfileContainer>
  );
};

export default UserProfile;