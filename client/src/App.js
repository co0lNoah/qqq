import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';

import './App.css';

// Import components
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './containers/Home';
import Login from './containers/Login';
import Register from './containers/Register';
import Dashboard from './containers/Dashboard';
import ResumeBuilder from './containers/ResumeBuilder';
import PortfolioBuilder from './containers/PortfolioBuilder';
import TemplateGallery from './containers/TemplateGallery';
import ThemeCustomizer from './containers/ThemeCustomizer';
import UserProfile from './containers/UserProfile';

// Create a client for React Query
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="App">
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/resume-builder" element={<ResumeBuilder />} />
              <Route path="/resume-builder/:id" element={<ResumeBuilder />} />
              <Route path="/portfolio-builder" element={<PortfolioBuilder />} />
              <Route path="/portfolio-builder/:id" element={<PortfolioBuilder />} />
              <Route path="/templates" element={<TemplateGallery />} />
              <Route path="/themes" element={<ThemeCustomizer />} />
              <Route path="/profile" element={<UserProfile />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;