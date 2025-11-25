import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiUser, FiLogOut, FiGrid, FiFileText, FiBriefcase } from 'react-icons/fi';
import styled from 'styled-components';

const HeaderContainer = styled.header`
  background-color: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
`;

const Nav = styled.nav`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled(Link)`
  font-size: 1.5rem;
  font-weight: bold;
  color: #007bff;
  text-decoration: none;
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;

  @media (max-width: 768px) {
    display: ${props => props.isOpen ? 'flex' : 'none'};
    position: fixed;
    top: 70px;
    left: 0;
    right: 0;
    background-color: white;
    flex-direction: column;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  }
`;

const NavLink = styled(Link)`
  margin: 0 15px;
  text-decoration: none;
  color: #333;
  font-weight: 500;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background-color 0.2s;

  &:hover {
    background-color: #f0f0f0;
  }

  &.active {
    color: #007bff;
    background-color: #e6f0ff;
  }

  @media (max-width: 768px) {
    margin: 5px 0;
    width: 100%;
    text-align: center;
  }
`;

const AuthButtons = styled.div`
  display: flex;
  gap: 10px;

  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;
    margin-top: 15px;
  }
`;

const UserMenu = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const UserAvatar = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #007bff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  cursor: pointer;
`;

const Dropdown = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  background-color: white;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  border-radius: 4px;
  padding: 10px 0;
  min-width: 150px;
  z-index: 1000;
`;

const DropdownItem = styled.div`
  padding: 10px 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;

  &:hover {
    background-color: #f0f0f0;
  }
`;

const MenuButton = styled.button`
  display: none;
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;

  @media (max-width: 768px) {
    display: block;
  }
`;

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
    setIsUserMenuOpen(false);
    navigate('/');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  return (
    <HeaderContainer>
      <Nav>
        <Logo to="/">ResumeBuilder</Logo>
        
        <MenuButton onClick={toggleMenu}>
          {isMenuOpen ? <FiX /> : <FiMenu />}
        </MenuButton>
        
        <NavLinks isOpen={isMenuOpen}>
          <NavLink to="/" onClick={() => setIsMenuOpen(false)}>Home</NavLink>
          
          {isLoggedIn ? (
            <>
              <NavLink to="/dashboard" onClick={() => setIsMenuOpen(false)}>Dashboard</NavLink>
              <NavLink to="/resume-builder" onClick={() => setIsMenuOpen(false)}>
                <FiFileText /> Resume
              </NavLink>
              <NavLink to="/portfolio-builder" onClick={() => setIsMenuOpen(false)}>
                <FiBriefcase /> Portfolio
              </NavLink>
              <NavLink to="/templates" onClick={() => setIsMenuOpen(false)}>
                <FiGrid /> Templates
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={() => setIsMenuOpen(false)}>Login</NavLink>
              <NavLink to="/register" onClick={() => setIsMenuOpen(false)}>Register</NavLink>
            </>
          )}
          
          {isLoggedIn && (
            <UserMenu>
              <UserAvatar onClick={toggleUserMenu}>
                {user?.firstName?.charAt(0) || 'U'}
              </UserAvatar>
              
              {isUserMenuOpen && (
                <Dropdown>
                  <DropdownItem onClick={() => navigate('/profile')}>
                    <FiUser /> Profile
                  </DropdownItem>
                  <DropdownItem onClick={handleLogout}>
                    <FiLogOut /> Logout
                  </DropdownItem>
                </Dropdown>
              )}
            </UserMenu>
          )}
          
          {!isLoggedIn && (
            <AuthButtons>
              <NavLink to="/login" className="btn btn-secondary">Login</NavLink>
              <NavLink to="/register" className="btn btn-primary">Sign Up</NavLink>
            </AuthButtons>
          )}
        </NavLinks>
      </Nav>
    </HeaderContainer>
  );
};

export default Header;