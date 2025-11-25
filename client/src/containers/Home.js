import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

const HomeContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const HeroSection = styled.section`
  text-align: center;
  padding: 4rem 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px;
  margin-bottom: 3rem;
`;

const HeroTitle = styled.h1`
  font-size: 3rem;
  margin-bottom: 1rem;
  font-weight: bold;
`;

const HeroSubtitle = styled.p`
  font-size: 1.2rem;
  margin-bottom: 2rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

const CTAButton = styled(Link)`
  display: inline-block;
  background-color: #fff;
  color: #667eea;
  padding: 12px 30px;
  border-radius: 25px;
  text-decoration: none;
  font-weight: bold;
  font-size: 1.1rem;
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }
`;

const FeaturesSection = styled.section`
  margin-bottom: 3rem;
`;

const SectionTitle = styled.h2`
  text-align: center;
  font-size: 2rem;
  margin-bottom: 2rem;
  color: #333;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 2rem;
`;

const FeatureCard = styled.div`
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-5px);
  }
`;

const FeatureIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #667eea;
`;

const FeatureTitle = styled.h3`
  font-size: 1.3rem;
  margin-bottom: 1rem;
  color: #333;
`;

const FeatureDescription = styled.p`
  color: #666;
  line-height: 1.6;
`;

const CtaSection = styled.section`
  text-align: center;
  padding: 4rem 1rem;
  background-color: #f8f9fa;
  border-radius: 8px;
`;

const CtaTitle = styled.h2`
  font-size: 2rem;
  margin-bottom: 1rem;
  color: #333;
`;

const CtaSubtitle = styled.p`
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 2rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

const Home = () => {
  const features = [
    {
      icon: '📝',
      title: 'Resume Builder',
      description: 'Create professional resumes with our easy-to-use drag-and-drop builder. Choose from hundreds of templates and customize to your needs.'
    },
    {
      icon: '💼',
      title: 'Portfolio Builder',
      description: 'Build stunning portfolios to showcase your work. Add projects, testimonials, and customize the layout to highlight your skills.'
    },
    {
      icon: '🎨',
      title: 'Custom Themes',
      description: 'Personalize your resume and portfolio with custom themes. Adjust colors, fonts, and layouts to match your brand.'
    },
    {
      icon: '📄',
      title: 'PDF Export',
      description: 'Export your resume and portfolio to professional PDFs with one click. Perfect for sharing with employers and clients.'
    },
    {
      icon: '📱',
      title: 'Responsive Design',
      description: 'Your resume and portfolio will look great on any device. Our templates are optimized for all screen sizes.'
    },
    {
      icon: '🔒',
      title: 'Secure & Private',
      description: 'Your data is safe with us. We use industry-standard security measures to protect your personal information.'
    }
  ];

  return (
    <HomeContainer>
      <HeroSection>
        <HeroTitle>Create Professional Resumes & Portfolios</HeroTitle>
        <HeroSubtitle>
          Build stunning resumes and portfolios in minutes with our intuitive builder. 
          No design skills needed - just focus on showcasing your talents.
        </HeroSubtitle>
        <CTAButton to="/register">Get Started Free</CTAButton>
      </HeroSection>

      <FeaturesSection>
        <SectionTitle>Why Choose Our Builder?</SectionTitle>
        <FeaturesGrid>
          {features.map((feature, index) => (
            <FeatureCard key={index}>
              <FeatureIcon>{feature.icon}</FeatureIcon>
              <FeatureTitle>{feature.title}</FeatureTitle>
              <FeatureDescription>{feature.description}</FeatureDescription>
            </FeatureCard>
          ))}
        </FeaturesGrid>
      </FeaturesSection>

      <CtaSection>
        <CtaTitle>Ready to Build Your Professional Presence?</CtaTitle>
        <CtaSubtitle>
          Join thousands of professionals who have created stunning resumes and portfolios with our builder.
        </CtaSubtitle>
        <CTAButton to="/register">Start Building Now</CTAButton>
      </CtaSection>
    </HomeContainer>
  );
};

export default Home;