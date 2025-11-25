import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import styled from 'styled-components';

const DashboardContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const DashboardTitle = styled.h1`
  font-size: 2rem;
  margin-bottom: 2rem;
  color: #333;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 2.5rem;
  font-weight: bold;
  color: #007bff;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  color: #666;
  font-size: 1rem;
`;

const ActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const ActionCard = styled(Link)`
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  }
`;

const ActionIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #007bff;
`;

const ActionTitle = styled.h3`
  font-size: 1.3rem;
  margin-bottom: 0.5rem;
  color: #333;
`;

const ActionDescription = styled.p`
  color: #666;
  line-height: 1.6;
`;

const RecentItems = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: #333;
`;

const ItemList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Item = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #eee;

  &:last-child {
    border-bottom: none;
  }
`;

const ItemInfo = styled.div`
  flex: 1;
`;

const ItemTitle = styled.h4`
  margin: 0 0 0.25rem 0;
  color: #333;
`;

const ItemDate = styled.div`
  color: #666;
  font-size: 0.9rem;
`;

const ItemActions = styled.div`
  display: flex;
  gap: 0.5rem;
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
`;

const Dashboard = () => {
  // Get user profile
  const { data: user } = useQuery(
    'userProfile',
    () => axios.get('/api/auth/profile').then(res => res.data.user),
    {
      retry: false
    }
  );

  // Get user's resumes
  const { data: resumes } = useQuery(
    'userResumes',
    () => axios.get('/api/resumes').then(res => res.data.resumes),
    {
      retry: false
    }
  );

  // Get user's portfolios
  const { data: portfolios } = useQuery(
    'userPortfolios',
    () => axios.get('/api/portfolios').then(res => res.data.portfolios),
    {
      retry: false
    }
  );

  const stats = [
    { label: 'Resumes', value: resumes?.length || 0 },
    { label: 'Portfolios', value: portfolios?.length || 0 },
    { label: 'Templates Used', value: 0 }, // This would come from the backend
    { label: 'Projects Added', value: portfolios?.reduce((acc, portfolio) => acc + (portfolio.projects?.length || 0), 0) || 0 }
  ];

  const recentResumes = (resumes || []).slice(0, 3);
  const recentPortfolios = (portfolios || []).slice(0, 3);

  return (
    <DashboardContainer>
      <DashboardTitle>Welcome back, {user?.firstName}!</DashboardTitle>

      <StatsGrid>
        {stats.map((stat, index) => (
          <StatCard key={index}>
            <StatNumber>{stat.value}</StatNumber>
            <StatLabel>{stat.label}</StatLabel>
          </StatCard>
        ))}
      </StatsGrid>

      <ActionsGrid>
        <ActionCard to="/resume-builder">
          <ActionIcon>📝</ActionIcon>
          <ActionTitle>Create Resume</ActionTitle>
          <ActionDescription>Build a professional resume with our easy-to-use builder</ActionDescription>
        </ActionCard>

        <ActionCard to="/portfolio-builder">
          <ActionIcon>💼</ActionIcon>
          <ActionTitle>Create Portfolio</ActionTitle>
          <ActionDescription>Build a stunning portfolio to showcase your work</ActionDescription>
        </ActionCard>

        <ActionCard to="/templates">
          <ActionIcon>🎨</ActionIcon>
          <ActionTitle>Browse Templates</ActionTitle>
          <ActionDescription>Choose from hundreds of professional templates</ActionDescription>
        </ActionCard>
      </ActionsGrid>

      <RecentItems>
        <SectionTitle>Recent Items</SectionTitle>
        
        <ItemList>
          {recentResumes.map(resume => (
            <Item key={resume._id}>
              <ItemInfo>
                <ItemTitle>{resume.title}</ItemTitle>
                <ItemDate>Created: {new Date(resume.createdAt).toLocaleDateString()}</ItemDate>
              </ItemInfo>
              <ItemActions>
                <Button className="btn btn-primary" onClick={(e) => {
                  e.preventDefault();
                  window.location.href = `/resume-builder/${resume._id}`;
                }}>
                  Edit
                </Button>
                <Button className="btn btn-secondary" onClick={(e) => {
                  e.preventDefault();
                  window.location.href = `/api/resumes/${resume._id}/export/pdf`;
                }}>
                  Export
                </Button>
              </ItemActions>
            </Item>
          ))}
          
          {recentPortfolios.map(portfolio => (
            <Item key={portfolio._id}>
              <ItemInfo>
                <ItemTitle>{portfolio.title}</ItemTitle>
                <ItemDate>Created: {new Date(portfolio.createdAt).toLocaleDateString()}</ItemDate>
              </ItemInfo>
              <ItemActions>
                <Button className="btn btn-primary" onClick={(e) => {
                  e.preventDefault();
                  window.location.href = `/portfolio-builder/${portfolio._id}`;
                }}>
                  Edit
                </Button>
                <Button className="btn btn-secondary" onClick={(e) => {
                  e.preventDefault();
                  window.location.href = `/api/portfolios/${portfolio._id}/export/pdf`;
                }}>
                  Export
                </Button>
              </ItemActions>
            </Item>
          ))}
        </ItemList>
      </RecentItems>
    </DashboardContainer>
  );
};

export default Dashboard;