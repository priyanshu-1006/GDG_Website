import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/useAuth';
import { 
  Menu, 
  X, 
  Sun, 
  Moon, 
  User, 
  Settings, 
  LogOut,
  ChevronDown,
  Home,
  Calendar,
  Users,
  Info
} from 'lucide-react';

// Animations
const slideIn = keyframes`
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
`;

const glow = keyframes`
  0%, 100% { box-shadow: 0 0 20px rgba(66, 133, 244, 0.3); }
  50% { box-shadow: 0 0 30px rgba(66, 133, 244, 0.5); }
`;

// Styled Components
const HeaderContainer = styled(motion.header)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  padding: 1rem 2rem;
  background: ${({ scrolled, theme }) => 
    scrolled 
      ? 'rgba(255, 255, 255, 0.1)' 
      : 'transparent'
  };
  backdrop-filter: ${({ scrolled }) => 
    scrolled ? 'blur(20px)' : 'none'
  };
  border-bottom: ${({ scrolled }) => 
    scrolled ? '1px solid rgba(255, 255, 255, 0.1)' : 'none'
  };
  transition: all 0.3s ease;

  @media (max-width: 768px) {
    padding: 1rem;
  }
`;

const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-family: 'Google Sans', sans-serif;
  color: ${({ theme }) => theme.colors.text.primary};
  text-decoration: none;
  cursor: pointer;

  .logo-image {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    object-fit: cover;
    animation: ${glow} 3s ease infinite;
  }

  .logo-text {
    display: flex;
    flex-direction: column;
    line-height: 1.1;
    
    .main {
      font-size: 1.25rem;
      font-weight: 700;
      background: linear-gradient(135deg, 
        #0057e7, 
        #d62d20
      );
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    
    .sub {
      font-size: 0.7rem;
      color: ${({ theme }) => theme.colors.text.secondary};
      font-weight: 400;
      max-width: 200px;
      line-height: 1.2;
    }
  }

  @media (max-width: 768px) {
    .logo-text .sub {
      display: none;
    }
  }
`;

const Navigation = styled.nav`
  display: flex;
  align-items: center;
  gap: 2rem;

  @media (max-width: 768px) {
    display: none;
  }
`;

const NavLink = styled(Link)`
  position: relative;
  padding: 0.75rem 1rem;
  color: ${({ theme }) => theme.colors.text.primary};
  text-decoration: none;
  font-weight: 500;
  border-radius: 10px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: translateY(-2px);
  }

  &.active {
    background: linear-gradient(135deg, 
      ${({ theme }) => theme.colors.primary.blue}, 
      ${({ theme }) => theme.colors.primary.red}
    );
    color: white;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 50%;
    width: 0;
    height: 2px;
    background: linear-gradient(90deg, 
      ${({ theme }) => theme.colors.primary.blue}, 
      ${({ theme }) => theme.colors.primary.red}
    );
    transition: all 0.3s ease;
    transform: translateX(-50%);
  }

  &:hover::after,
  &.active::after {
    width: 80%;
  }
`;

const ActionContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const ThemeToggle = styled(motion.button)`
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  }
`;

const ProfileDropdown = styled(motion.div)`
  position: relative;
`;

const ProfileButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: translateY(-2px);
  }

  .avatar {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: linear-gradient(135deg, 
      ${({ theme }) => theme.colors.primary.blue}, 
      ${({ theme }) => theme.colors.primary.red}
    );
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 600;
  }
`;

const DropdownMenu = styled(motion.div)`
  position: absolute;
  top: calc(100% + 0.5rem);
  right: 0;
  min-width: 200px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 15px;
  padding: 0.5rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
`;

const DropdownItem = styled(motion.button)`
  width: 100%;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: ${({ theme }) => theme.colors.text.primary};
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: translateX(5px);
  }
`;

const AuthButton = styled(motion.button)`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.primary.blue}, 
    ${({ theme }) => theme.colors.primary.red}
  );
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(66, 133, 244, 0.3);
  }
`;

const MobileMenuToggle = styled(motion.button)`
  display: none;
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;

  @media (max-width: 768px) {
    display: flex;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: translateY(-2px);
  }
`;

const MobileMenu = styled(motion.div)`
  position: fixed;
  top: 0;
  right: 0;
  width: 280px;
  height: 100vh;
  background: rgba(0, 0, 0, 0.95);
  backdrop-filter: blur(20px);
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  padding: 2rem 1rem;
  z-index: 1001;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const MobileNavLink = styled(Link)`
  padding: 1rem 1.5rem;
  color: ${({ theme }) => theme.colors.text.primary};
  text-decoration: none;
  font-weight: 500;
  border-radius: 12px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 1rem;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: translateX(5px);
  }

  &.active {
    background: linear-gradient(135deg, 
      ${({ theme }) => theme.colors.primary.blue}, 
      ${({ theme }) => theme.colors.primary.red}
    );
    color: white;
  }
`;

const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
`;

const ModernHeader = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/events', label: 'Events', icon: Calendar },
    { path: '/team', label: 'Team', icon: Users },
    { path: '/about', label: 'About', icon: Info }
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  const handleProfileClick = () => {
    setProfileDropdownOpen(!profileDropdownOpen);
  };

  const handleLogout = () => {
    logout();
    setProfileDropdownOpen(false);
  };

  return (
    <>
      <HeaderContainer
        scrolled={scrolled}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <HeaderContent>
          <Logo
            as={Link}
            to="/"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <img 
              src="/GDG_Logo.svg" 
              alt="GDG Logo" 
              className="logo-image" 
            />
            <div className="logo-text">
              <div className="main">Google Developer Groups</div>
              <div className="sub">On Campus Madan Mohan Malaviya University of Technology</div>
            </div>
          </Logo>

          <Navigation>
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={location.pathname === item.path ? 'active' : ''}
              >
                <item.icon size={16} />
                {item.label}
              </NavLink>
            ))}
          </Navigation>

          <ActionContainer>
            <ThemeToggle
              onClick={toggleTheme}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {theme.name === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </ThemeToggle>

            {isAuthenticated ? (
              <ProfileDropdown>
                <ProfileButton
                  onClick={handleProfileClick}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="avatar">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span>{user?.name || 'User'}</span>
                  <ChevronDown size={16} />
                </ProfileButton>

                <AnimatePresence>
                  {profileDropdownOpen && (
                    <DropdownMenu
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    >
                      <DropdownItem whileHover={{ x: 5 }}>
                        <User size={16} />
                        Profile
                      </DropdownItem>
                      <DropdownItem whileHover={{ x: 5 }}>
                        <Settings size={16} />
                        Settings
                      </DropdownItem>
                      <DropdownItem onClick={handleLogout} whileHover={{ x: 5 }}>
                        <LogOut size={16} />
                        Logout
                      </DropdownItem>
                    </DropdownMenu>
                  )}
                </AnimatePresence>
              </ProfileDropdown>
            ) : (
              <AuthButton
                as={Link}
                to="/auth"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Sign In
              </AuthButton>
            )}

            <MobileMenuToggle
              onClick={() => setMobileMenuOpen(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Menu size={20} />
            </MobileMenuToggle>
          </ActionContainer>
        </HeaderContent>
      </HeaderContainer>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <Overlay
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
            />
            <MobileMenu
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
            >
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
                <motion.button
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    width: '44px',
                    height: '44px',
                    border: 'none',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <X size={20} />
                </motion.button>
              </div>

              {navItems.map((item) => (
                <MobileNavLink
                  key={item.path}
                  to={item.path}
                  className={location.pathname === item.path ? 'active' : ''}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon size={20} />
                  {item.label}
                </MobileNavLink>
              ))}

              {!isAuthenticated && (
                <AuthButton
                  as={Link}
                  to="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ marginTop: '2rem' }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Sign In
                </AuthButton>
              )}
            </MobileMenu>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default ModernHeader;