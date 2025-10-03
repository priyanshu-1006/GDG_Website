import React from 'react';
import styled, { keyframes } from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Github, 
  Twitter, 
  Linkedin, 
  Instagram,
  Heart,
  ExternalLink,
  ArrowUp
} from 'lucide-react';

// Animations
const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
`;

const glow = keyframes`
  0%, 100% { box-shadow: 0 0 20px rgba(66, 133, 244, 0.3); }
  50% { box-shadow: 0 0 30px rgba(66, 133, 244, 0.5); }
`;

// Styled Components
const FooterContainer = styled.footer`
  background: linear-gradient(135deg, 
    rgba(0, 0, 0, 0.9), 
    rgba(66, 133, 244, 0.1)
  );
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%234285f4' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
  }
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 4rem 2rem 2rem;
  position: relative;
  z-index: 2;

  @media (max-width: 768px) {
    padding: 3rem 1rem 2rem;
  }
`;

const FooterTop = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 3rem;
  margin-bottom: 3rem;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
`;

const FooterSection = styled(motion.div)`
  h3 {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
    color: ${({ theme }) => theme.colors.text.primary};
    position: relative;

    &::after {
      content: '';
      position: absolute;
      bottom: -0.5rem;
      left: 0;
      width: 40px;
      height: 2px;
      background: linear-gradient(90deg, 
        ${({ theme }) => theme.colors.primary.blue}, 
        ${({ theme }) => theme.colors.primary.red}
      );
    }
  }

  p {
    color: ${({ theme }) => theme.colors.text.secondary};
    line-height: 1.6;
    margin-bottom: 1rem;
  }
`;

const FooterLink = styled(motion.a)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  text-decoration: none;
  transition: all 0.3s ease;
  border-radius: 8px;
  padding: 0.75rem;
  margin: 0 -0.75rem;

  &:hover {
    color: ${({ theme }) => theme.colors.primary.blue};
    background: rgba(255, 255, 255, 0.05);
    transform: translateX(5px);
  }

  svg {
    color: ${({ theme }) => theme.colors.primary.blue};
  }
`;

const SocialLinks = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
`;

const SocialLink = styled(motion.a)`
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.text.primary};
  text-decoration: none;
  transition: all 0.3s ease;
  animation: ${float} 3s ease-in-out infinite;

  &:hover {
    background: ${({ bgColor }) => bgColor || 'rgba(66, 133, 244, 0.2)'};
    transform: translateY(-3px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  }

  &:nth-child(2) { animation-delay: 0.5s; }
  &:nth-child(3) { animation-delay: 1s; }
  &:nth-child(4) { animation-delay: 1.5s; }
`;

const NewsletterForm = styled(motion.form)`
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const NewsletterInput = styled.input`
  flex: 1;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: 1rem;
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    background: rgba(255, 255, 255, 0.15);
    border-color: ${({ theme }) => theme.colors.primary.blue};
    box-shadow: 0 0 20px rgba(66, 133, 244, 0.3);
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.tertiary};
  }
`;

const NewsletterButton = styled(motion.button)`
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
  white-space: nowrap;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(66, 133, 244, 0.3);
  }
`;

const FooterBottom = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin-top: 2rem;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
`;

const Copyright = styled.p`
  color: ${({ theme }) => theme.colors.text.tertiary};
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  .heart {
    color: ${({ theme }) => theme.colors.primary.red};
    animation: ${float} 2s ease-in-out infinite;
  }
`;

const BackToTop = styled(motion.button)`
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.primary.blue}, 
    ${({ theme }) => theme.colors.primary.red}
  );
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  animation: ${glow} 3s ease infinite;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 15px 30px rgba(66, 133, 244, 0.4);
  }
`;

const QuickStats = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2rem;
  margin-bottom: 3rem;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
    padding: 1.5rem;
  }
`;

const StatItem = styled(motion.div)`
  text-align: center;
  padding: 1rem;

  .number {
    font-size: 2rem;
    font-weight: 800;
    color: ${({ theme }) => theme.colors.primary.blue};
    margin-bottom: 0.5rem;
    display: block;
  }

  .label {
    color: ${({ theme }) => theme.colors.text.secondary};
    font-weight: 500;
    font-size: 0.875rem;
  }
`;

const ModernFooter = () => {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    // Handle newsletter subscription
    console.log('Newsletter subscription');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  return (
    <FooterContainer>
      <FooterContent>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <FooterTop>
            <FooterSection variants={itemVariants}>
              <h3>GDG MMMUT</h3>
              <p>
                Building a community of passionate developers, innovators, and tech enthusiasts. 
                Join us in developing tomorrow's technology today.
              </p>
              <SocialLinks>
                <SocialLink
                  href="https://github.com/gdg-mmmut"
                  target="_blank"
                  rel="noopener noreferrer"
                  bgColor="rgba(0, 0, 0, 0.8)"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Github size={20} />
                </SocialLink>
                <SocialLink
                  href="https://twitter.com/gdg_mmmut"
                  target="_blank"
                  rel="noopener noreferrer"
                  bgColor="rgba(29, 161, 242, 0.8)"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Twitter size={20} />
                </SocialLink>
                <SocialLink
                  href="https://linkedin.com/company/gdg-mmmut"
                  target="_blank"
                  rel="noopener noreferrer"
                  bgColor="rgba(0, 119, 181, 0.8)"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Linkedin size={20} />
                </SocialLink>
                <SocialLink
                  href="https://instagram.com/gdg_mmmut"
                  target="_blank"
                  rel="noopener noreferrer"
                  bgColor="rgba(225, 48, 108, 0.8)"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Instagram size={20} />
                </SocialLink>
              </SocialLinks>
            </FooterSection>

            <FooterSection variants={itemVariants}>
              <h3>Quick Links</h3>
              <FooterLink href="/about">About Us</FooterLink>
              <FooterLink href="/events">Events</FooterLink>
              <FooterLink href="/team">Our Team</FooterLink>
              <FooterLink href="/contact">Contact</FooterLink>
              <FooterLink href="/blog">
                Blog
                <ExternalLink size={14} />
              </FooterLink>
            </FooterSection>

            <FooterSection variants={itemVariants}>
              <h3>Contact Info</h3>
              <FooterLink href="mailto:gdg@mmmut.ac.in">
                <Mail size={16} />
                gdg@mmmut.ac.in
              </FooterLink>
              <FooterLink href="tel:+911234567890">
                <Phone size={16} />
                +91 12345 67890
              </FooterLink>
              <FooterLink href="https://maps.google.com/?q=MMMUT+Gorakhpur">
                <MapPin size={16} />
                MMMUT, Gorakhpur
              </FooterLink>
            </FooterSection>

            <FooterSection variants={itemVariants}>
              <h3>Stay Updated</h3>
              <p>Subscribe to our newsletter for latest updates and events.</p>
              <NewsletterForm onSubmit={handleNewsletterSubmit}>
                <NewsletterInput
                  type="email"
                  placeholder="Enter your email"
                  required
                />
                <NewsletterButton
                  type="submit"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Subscribe
                </NewsletterButton>
              </NewsletterForm>
            </FooterSection>
          </FooterTop>

          <FooterBottom>
            <Copyright>
              © {currentYear} GDG MMMUT. Made with
              <Heart size={16} className="heart" />
              by the GDG Team
            </Copyright>
            
            <BackToTop
              onClick={scrollToTop}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              title="Back to top"
            >
              <ArrowUp size={20} />
            </BackToTop>
          </FooterBottom>
        </motion.div>
      </FooterContent>
    </FooterContainer>
  );
};

export default ModernFooter;