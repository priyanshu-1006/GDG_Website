import React, { useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { 
  Users, 
  Target, 
  Lightbulb, 
  Zap, 
  Heart, 
  Award,
  Calendar,
  MapPin,
  ArrowRight,
  Code,
  Coffee,
  BookOpen,
  Rocket
} from 'lucide-react';

// Animations
const float = keyframes`
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-10px) rotate(2deg); }
`;

const glow = keyframes`
  0%, 100% { box-shadow: 0 0 20px rgba(66, 133, 244, 0.3); }
  50% { box-shadow: 0 0 40px rgba(66, 133, 244, 0.6); }
`;

const gradient = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

// Styled Components
const PageContainer = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.background.primary};
  padding-top: 5rem;
  overflow-x: hidden;
`;

const HeroSection = styled.section`
  position: relative;
  padding: 4rem 1rem;
  text-align: center;
  background: linear-gradient(135deg, 
    rgba(66, 133, 244, 0.1), 
    rgba(219, 68, 55, 0.05),
    rgba(244, 180, 0, 0.05),
    rgba(15, 157, 88, 0.05)
  );
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%234285f4' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
  }
`;

const HeroContent = styled(motion.div)`
  max-width: 800px;
  margin: 0 auto;
  position: relative;
  z-index: 2;

  h1 {
    font-size: clamp(2.5rem, 6vw, 4rem);
    font-weight: 800;
    margin-bottom: 1rem;
    background: linear-gradient(135deg, 
      ${({ theme }) => theme.colors.text.primary}, 
      ${({ theme }) => theme.colors.primary.blue},
      ${({ theme }) => theme.colors.primary.red}
    );
    background-size: 400% 400%;
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: ${gradient} 3s ease infinite;
  }

  p {
    font-size: 1.25rem;
    color: ${({ theme }) => theme.colors.text.secondary};
    margin-bottom: 2rem;
    line-height: 1.6;
    max-width: 600px;
    margin-left: auto;
    margin-right: auto;
  }
`;

const StatsContainer = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 2rem;
  margin: 4rem auto;
  max-width: 800px;
  padding: 0 1rem;
`;

const StatItem = styled(motion.div)`
  text-align: center;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 2rem 1rem;
  transition: all 0.4s ease;

  &:hover {
    transform: translateY(-5px);
    background: rgba(255, 255, 255, 0.08);
    border-color: ${({ theme }) => theme.colors.primary.blue};
  }

  .number {
    font-size: 2.5rem;
    font-weight: 800;
    color: ${({ theme }) => theme.colors.primary.blue};
    margin-bottom: 0.5rem;
    display: block;
  }

  .label {
    color: ${({ theme }) => theme.colors.text.secondary};
    font-weight: 600;
    font-size: 1rem;
  }

  @media (max-width: 768px) {
    padding: 1.5rem 1rem;
    
    .number {
      font-size: 2rem;
    }
    
    .label {
      font-size: 0.875rem;
    }
  }
`;

const Section = styled.section`
  padding: 4rem 1rem;
  max-width: 1200px;
  margin: 0 auto;

  @media (max-width: 768px) {
    padding: 3rem 1rem;
  }
`;

const SectionTitle = styled(motion.h2)`
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 700;
  text-align: center;
  margin-bottom: 3rem;
  color: ${({ theme }) => theme.colors.text.primary};
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: -1rem;
    left: 50%;
    transform: translateX(-50%);
    width: 80px;
    height: 4px;
    background: linear-gradient(90deg, 
      ${({ theme }) => theme.colors.primary.blue}, 
      ${({ theme }) => theme.colors.primary.red}
    );
    border-radius: 2px;
  }
`;

const ValuesGrid = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 3rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
`;

const ValueCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 2rem;
  text-align: center;
  position: relative;
  overflow: hidden;
  transition: all 0.4s ease;

  &:hover {
    transform: translateY(-8px);
    background: rgba(255, 255, 255, 0.06);
    border-color: ${({ theme }) => theme.colors.primary.blue};
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 2px;
    background: linear-gradient(90deg, 
      ${({ theme }) => theme.colors.primary.blue}, 
      ${({ theme }) => theme.colors.primary.red}
    );
    transition: left 0.6s ease;
  }

  &:hover::before {
    left: 100%;
  }

  .icon {
    width: 60px;
    height: 60px;
    margin: 0 auto 1.5rem;
    background: linear-gradient(135deg, 
      ${({ theme }) => theme.colors.primary.blue}, 
      ${({ theme }) => theme.colors.primary.red}
    );
    border-radius: 15px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    animation: ${float} 3s ease-in-out infinite;
  }

  h3 {
    font-size: 1.5rem;
    font-weight: 700;
    margin-bottom: 1rem;
    color: ${({ theme }) => theme.colors.text.primary};
  }

  p {
    color: ${({ theme }) => theme.colors.text.secondary};
    line-height: 1.6;
  }

  @media (max-width: 768px) {
    padding: 1.5rem;
    
    .icon {
      width: 50px;
      height: 50px;
      margin-bottom: 1rem;
    }
    
    h3 {
      font-size: 1.25rem;
    }
    
    p {
      font-size: 0.9rem;
    }
  }
`;

const TimelineContainer = styled(motion.div)`
  position: relative;
  max-width: 800px;
  margin: 3rem auto;

  &::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 2px;
    background: linear-gradient(180deg, 
      ${({ theme }) => theme.colors.primary.blue}, 
      ${({ theme }) => theme.colors.primary.red}
    );
    transform: translateX(-50%);

    @media (max-width: 768px) {
      left: 2rem;
    }
  }
`;

const TimelineItem = styled(motion.div)`
  display: flex;
  align-items: center;
  margin-bottom: 3rem;
  position: relative;

  &:nth-child(odd) {
    flex-direction: row-reverse;
    text-align: right;

    .timeline-content {
      margin-right: 3rem;
      margin-left: 0;
    }
  }

  &:nth-child(even) {
    .timeline-content {
      margin-left: 3rem;
      margin-right: 0;
    }
  }

  @media (max-width: 768px) {
    flex-direction: row !important;
    text-align: left !important;

    .timeline-content {
      margin-left: 4rem !important;
      margin-right: 0 !important;
    }
  }

  .timeline-marker {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    width: 16px;
    height: 16px;
    background: ${({ theme }) => theme.colors.primary.blue};
    border-radius: 50%;
    border: 4px solid ${({ theme }) => theme.colors.background.primary};
    z-index: 2;

    @media (max-width: 768px) {
      left: 2rem;
    }
  }

  .timeline-content {
    flex: 1;
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 15px;
    padding: 1.5rem;
    max-width: 350px;

    h4 {
      font-size: 1.25rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      color: ${({ theme }) => theme.colors.text.primary};
    }

    .date {
      color: ${({ theme }) => theme.colors.primary.blue};
      font-weight: 600;
      margin-bottom: 0.5rem;
      font-size: 0.9rem;
    }

    p {
      color: ${({ theme }) => theme.colors.text.secondary};
      line-height: 1.5;
      margin: 0;
    }
  }
`;

const CTASection = styled(motion.section)`
  background: linear-gradient(135deg, 
    rgba(66, 133, 244, 0.1), 
    rgba(219, 68, 55, 0.1)
  );
  padding: 4rem 1rem;
  text-align: center;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%234285f4' fill-opacity='0.03'%3E%3Cpath d='M20 20c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10zm10 0c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10z'/%3E%3C/g%3E%3C/svg%3E") repeat;
  }
`;

const CTAContent = styled.div`
  max-width: 600px;
  margin: 0 auto;
  position: relative;
  z-index: 2;

  h2 {
    font-size: clamp(2rem, 5vw, 3rem);
    font-weight: 800;
    margin-bottom: 1rem;
    color: ${({ theme }) => theme.colors.text.primary};
  }

  p {
    font-size: 1.125rem;
    color: ${({ theme }) => theme.colors.text.secondary};
    margin-bottom: 2rem;
    line-height: 1.6;
  }
`;

const CTAButtons = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
`;

const CTAButton = styled(motion.a)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 2rem;
  border-radius: 15px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
  cursor: pointer;

  &.primary {
    background: linear-gradient(135deg, 
      ${({ theme }) => theme.colors.primary.blue}, 
      ${({ theme }) => theme.colors.primary.red}
    );
    color: white;
    box-shadow: 0 8px 25px rgba(66, 133, 244, 0.3);

    &:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 35px rgba(66, 133, 244, 0.4);
    }
  }

  &.secondary {
    background: transparent;
    color: ${({ theme }) => theme.colors.primary.blue};
    border: 2px solid ${({ theme }) => theme.colors.primary.blue};

    &:hover {
      background: ${({ theme }) => theme.colors.primary.blue};
      color: white;
      transform: translateY(-3px);
    }
  }

  @media (max-width: 768px) {
    padding: 0.875rem 1.5rem;
    font-size: 0.9rem;
  }
`;

const ModernAboutPage = () => {
  const heroRef = useRef(null);
  const valuesRef = useRef(null);
  const timelineRef = useRef(null);
  const ctaRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -50]);

  const heroInView = useInView(heroRef, { once: true });
  const valuesInView = useInView(valuesRef, { once: true });
  const timelineInView = useInView(timelineRef, { once: true });
  const ctaInView = useInView(ctaRef, { once: true });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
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

  const values = [
    {
      icon: <Users size={24} />,
      title: "Community First",
      description: "We believe in the power of collaboration and building strong relationships within our tech community."
    },
    {
      icon: <Lightbulb size={24} />,
      title: "Innovation",
      description: "Constantly exploring new technologies and pushing the boundaries of what's possible in software development."
    },
    {
      icon: <Heart size={24} />,
      title: "Inclusivity",
      description: "Creating a welcoming environment where everyone, regardless of background, can learn and grow together."
    },
    {
      icon: <Target size={24} />,
      title: "Excellence",
      description: "Striving for the highest standards in everything we do, from events to projects and community initiatives."
    }
  ];

  const timeline = [
    {
      date: "2020",
      title: "GDG MMMUT Founded",
      description: "Started as a small group of passionate developers with a vision to build a thriving tech community."
    },
    {
      date: "2021",
      title: "First Major Event",
      description: "Hosted our first major tech conference with over 200 attendees and industry speakers."
    },
    {
      date: "2022",
      title: "Community Growth",
      description: "Established our community presence and began building meaningful connections with students and tech enthusiasts."
    },
    {
      date: "2023",
      title: "Innovation Hub",
      description: "Established our innovation lab and started hosting regular hackathons and coding competitions."
    },
    {
      date: "2024",
      title: "Industry Partnerships",
      description: "Formed strategic partnerships with leading tech companies for internships and job placements."
    },
    {
      date: "2025",
      title: "Future Vision",
      description: "Continuing to grow and innovate, with plans for international collaborations and advanced workshops."
    }
  ];

  return (
    <PageContainer>
      <HeroSection ref={heroRef}>
        <HeroContent
          variants={containerVariants}
          initial="hidden"
          animate={heroInView ? "visible" : "hidden"}
        >
          <motion.h1 variants={itemVariants}>
            About GDG MMMUT
          </motion.h1>
          <motion.p variants={itemVariants}>
            We are a passionate community of developers, designers, and tech enthusiasts 
            dedicated to learning, building, and sharing knowledge in the ever-evolving 
            world of technology.
          </motion.p>
        </HeroContent>
      </HeroSection>

      <Section ref={valuesRef}>
        <SectionTitle
          variants={itemVariants}
          initial="hidden"
          animate={valuesInView ? "visible" : "hidden"}
        >
          Our Values
        </SectionTitle>
        
        <ValuesGrid
          variants={containerVariants}
          initial="hidden"
          animate={valuesInView ? "visible" : "hidden"}
        >
          {values.map((value, index) => (
            <ValueCard
              key={index}
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
            >
              <div className="icon">{value.icon}</div>
              <h3>{value.title}</h3>
              <p>{value.description}</p>
            </ValueCard>
          ))}
        </ValuesGrid>
      </Section>

      <Section ref={timelineRef}>
        <SectionTitle
          variants={itemVariants}
          initial="hidden"
          animate={timelineInView ? "visible" : "hidden"}
        >
          Our Journey
        </SectionTitle>
        
        <TimelineContainer
          variants={containerVariants}
          initial="hidden"
          animate={timelineInView ? "visible" : "hidden"}
        >
          {timeline.map((item, index) => (
            <TimelineItem key={index} variants={itemVariants}>
              <div className="timeline-marker" />
              <div className="timeline-content">
                <div className="date">{item.date}</div>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            </TimelineItem>
          ))}
        </TimelineContainer>
      </Section>

      <CTASection
        ref={ctaRef}
        variants={containerVariants}
        initial="hidden"
        animate={ctaInView ? "visible" : "hidden"}
        style={{ y }}
      >
        <CTAContent>
          <motion.h2 variants={itemVariants}>
            Join Our Community
          </motion.h2>
          <motion.p variants={itemVariants}>
            Ready to be part of something amazing? Join GDG MMMUT and connect with 
            like-minded developers, attend exciting events, and grow your skills.
          </motion.p>
          
          <motion.div variants={itemVariants}>
            <CTAButtons>
              <CTAButton
                href="/events"
                className="primary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Calendar size={20} />
                View Events
                <ArrowRight size={16} />
              </CTAButton>
              
              <CTAButton
                href="/contact"
                className="secondary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Users size={20} />
                Get In Touch
              </CTAButton>
            </CTAButtons>
          </motion.div>
        </CTAContent>
      </CTASection>
    </PageContainer>
  );
};

export default ModernAboutPage;