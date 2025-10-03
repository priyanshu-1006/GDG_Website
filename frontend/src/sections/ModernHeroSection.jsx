import React, { useEffect, useState, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { ChevronDown, Calendar, Users, Code, Zap } from 'lucide-react';

// Optimized animations with reduced complexity
const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
`;

const glow = keyframes`
  0%, 100% { box-shadow: 0 0 15px rgba(0, 87, 231, 0.2); }
  50% { box-shadow: 0 0 25px rgba(0, 87, 231, 0.4); }
`;

const gradient = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

// Styled Components
const HeroContainer = styled.section`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.background.primary};
  padding: 2rem 1rem;
`;

const BackgroundElements = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  z-index: 0;
`;

const FloatingShape = styled(motion.div)`
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(45deg, 
    rgba(0, 87, 231, 0.08), 
    rgba(214, 45, 32, 0.08), 
    rgba(255, 167, 0, 0.08), 
    rgba(0, 135, 68, 0.08)
  );
  background-size: 200% 200%;
  animation: ${gradient} 8s ease infinite;
  filter: blur(0.5px);
  will-change: transform;
`;

const ContentContainer = styled.div`
  max-width: 1200px;
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  align-items: center;
  z-index: 2;
  position: relative;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 2rem;
    text-align: center;
  }
`;

const TextContent = styled.div`
  z-index: 2;
`;

const PreTitle = styled(motion.p)`
  font-size: 1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary.blue};
  text-transform: uppercase;
  letter-spacing: 2px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &::before {
    content: '';
    width: 40px;
    height: 2px;
    background: linear-gradient(90deg, 
      ${({ theme }) => theme.colors.primary.blue}, 
      ${({ theme }) => theme.colors.primary.red}
    );
  }
`;

const MainTitle = styled(motion.h1)`
  font-size: clamp(2.5rem, 8vw, 4rem);
  font-weight: 700;
  line-height: 1.1;
  margin-bottom: 1rem;
  font-family: 'Google Sans Display', 'Google Sans', sans-serif;
  background: linear-gradient(135deg, 
    #202124, 
    #0057e7
  );
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-size: 200% 200%;
  animation: ${gradient} 4s ease infinite;
`;

const SubTitle = styled(motion.h2)`
  font-size: clamp(1.5rem, 5vw, 2.5rem);
  font-weight: 500;
  font-family: 'Google Sans', sans-serif;
  color: #d62d20;
  margin-bottom: 1.5rem;
`;

const Description = styled(motion.p)`
  font-size: 1.125rem;
  line-height: 1.6;
  font-family: 'Google Sans', sans-serif;
  color: ${({ theme }) => theme.colors.text.secondary};
  margin-bottom: 2rem;
  max-width: 500px;
`;

const CTAContainer = styled(motion.div)`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    justify-content: center;
  }
`;

const PrimaryButton = styled(motion.button)`
  padding: 1rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  border: none;
  border-radius: 50px;
  background: linear-gradient(135deg, 
    #0057e7, 
    #d62d20
  );
  color: white;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 20px 40px rgba(0, 87, 231, 0.3);
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    transition: left 0.5s ease;
  }

  &:hover::before {
    left: 100%;
  }
`;

const SecondaryButton = styled(motion.button)`
  padding: 1rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  border: 2px solid #0057e7;
  border-radius: 50px;
  background: transparent;
  color: #0057e7;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #0057e7;
    color: white;
    transform: translateY(-2px);
  }
`;

const VisualContent = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
`;

const TechOrb = styled(motion.div)`
  width: 400px;
  height: 400px;
  border-radius: 50%;
  background: linear-gradient(135deg, 
    rgba(66, 133, 244, 0.1), 
    rgba(219, 68, 55, 0.1),
    rgba(244, 180, 0, 0.1), 
    rgba(15, 157, 88, 0.1)
  );
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  animation: ${float} 6s ease-in-out infinite;

  @media (max-width: 768px) {
    width: 300px;
    height: 300px;
  }
`;

const TechIcon = styled(motion.div)`
  position: absolute;
  width: 60px;
  height: 60px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ color }) => color};
  font-size: 1.5rem;
  animation: ${glow} 3s ease infinite;
`;

const StatsContainer = styled(motion.div)`
  display: flex;
  justify-content: space-around;
  margin-top: 3rem;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
`;

const StatItem = styled(motion.div)`
  text-align: center;

  h3 {
    font-size: 2rem;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.primary.blue};
    margin-bottom: 0.5rem;
  }

  p {
    color: ${({ theme }) => theme.colors.text.secondary};
    font-weight: 500;
  }
`;

const ScrollIndicator = styled(motion.div)`
  position: absolute;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: ${({ theme }) => theme.colors.text.secondary};
  cursor: pointer;

  span {
    font-size: 0.875rem;
    font-weight: 500;
  }
`;

const ChevronIcon = styled(motion.div)`
  animation: ${float} 2s ease-in-out infinite;
`;

const ModernHeroSection = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 150]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.2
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

  const scrollToNextSection = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth'
    });
  };

  return (
    <HeroContainer ref={ref}>
      <BackgroundElements>
        {/* Floating shapes */}
        {Array.from({ length: 15 }).map((_, i) => (
          <FloatingShape
            key={i}
            style={{
              width: Math.random() * 200 + 50,
              height: Math.random() * 200 + 50,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              x: [0, Math.random() * 100 - 50],
              y: [0, Math.random() * 100 - 50],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut"
            }}
          />
        ))}
      </BackgroundElements>

      <motion.div
        style={{ y }}
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
      >
        <ContentContainer>
          <TextContent>
            <PreTitle variants={itemVariants}>
              <Zap size={16} />
              Community Driven
            </PreTitle>
            
            <MainTitle variants={itemVariants}>
              Google Developer Group
            </MainTitle>
            
            <SubTitle variants={itemVariants}>
              on Campus MMMUT
            </SubTitle>
            
            <Description variants={itemVariants}>
              Join our vibrant community of developers, innovators, and tech enthusiasts. 
              Learn, build, and grow together while developing tomorrow's technology today.
            </Description>
            
            <CTAContainer variants={itemVariants}>
              <PrimaryButton
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.location.href = '/events'}
              >
                Explore Events
              </PrimaryButton>
              
              <SecondaryButton
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.location.href = '/about'}
              >
                Learn More
              </SecondaryButton>
            </CTAContainer>
          </TextContent>

          <VisualContent>
            <TechOrb
              whileHover={{ scale: 1.05 }}
              animate={{
                rotateY: [0, 360],
              }}
              transition={{
                rotateY: { duration: 20, repeat: Infinity, ease: "linear" }
              }}
            >
              {/* Tech icons around the orb */}
              <TechIcon
                color="#4285f4"
                style={{ top: '10%', left: '50%', transform: 'translateX(-50%)' }}
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              >
                <Code size={24} />
              </TechIcon>
              
              <TechIcon
                color="#db4437"
                style={{ top: '50%', right: '10%', transform: 'translateY(-50%)' }}
                animate={{ rotate: -360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              >
                <Users size={24} />
              </TechIcon>
              
              <TechIcon
                color="#f4b400"
                style={{ bottom: '10%', left: '50%', transform: 'translateX(-50%)' }}
                animate={{ rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              >
                <Calendar size={24} />
              </TechIcon>
              
              <TechIcon
                color="#0f9d58"
                style={{ top: '50%', left: '10%', transform: 'translateY(-50%)' }}
                animate={{ rotate: -360 }}
                transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
              >
                <Zap size={24} />
              </TechIcon>

              {/* Center logo */}
              <motion.div
                style={{
                  fontSize: '4rem',
                  fontWeight: '800',
                  background: 'linear-gradient(135deg, #4285f4, #db4437, #f4b400, #0f9d58)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                GDG
              </motion.div>
            </TechOrb>
          </VisualContent>
        </ContentContainer>

        <ScrollIndicator
          variants={itemVariants}
          onClick={scrollToNextSection}
          whileHover={{ scale: 1.1 }}
        >
          <span>Scroll to explore</span>
          <ChevronIcon
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <ChevronDown size={20} />
          </ChevronIcon>
        </ScrollIndicator>
      </motion.div>
    </HeroContainer>
  );
};

export default ModernHeroSection;