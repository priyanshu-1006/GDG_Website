import { useRef, useEffect, lazy, Suspense } from 'react';
import styled from 'styled-components';
import { motion, useScroll, useTransform } from 'framer-motion';
import ModernHeroSection from '../sections/ModernHeroSection';
import AboutSection from '../sections/AboutSection';
import "../styles/Hero.css"
import PageTransition from '../components/PageTransition';

// Lazy load heavy components for better performance
const WinnersSection = lazy(() => import('../sections/WinnersSection'));
const SponsorsSection = lazy(() => import('../sections/SponsorsSection'));
const EventsSection = lazy(() => import('../sections/EventsSection'));
const ContactSection = lazy(() => import('../sections/ContactSection'));
const PreviousEventsSection = lazy(() => import('../sections/PreviousEventsSection').then(module => ({ default: module.PreviousEventsSection })));

const HomePageContainer = styled.div`
  position: relative;
  overflow-x: hidden;
  scroll-behavior: smooth;
  will-change: transform;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: 'Google Sans', sans-serif;
`;

const SectionWrapper = styled(motion.div)`
  will-change: transform, opacity;
  transform: translateZ(0); /* Hardware acceleration */
`;
const HomePage = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll();

  // Optimized intersection observer for better performance
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '50px'
      }
    );

    const sections = document.querySelectorAll('.animate-section');
    sections.forEach((section) => observer.observe(section));

    return () => {
      sections.forEach((section) => observer.unobserve(section));
    };
  }, []);

  // Optimized animation variants
  const sectionVariants = {
    hidden: { 
      opacity: 0, 
      y: 30,
      transition: { duration: 0.3 }
    },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.5,
        ease: [0.25, 0.25, 0.25, 0.75]
      }
    }
  };
  return (
    <PageTransition variant="scale">
      <HomePageContainer ref={containerRef}>
        <ModernHeroSection />
        
        <SectionWrapper 
          className="animate-section"
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <AboutSection />
        </SectionWrapper>

        <Suspense fallback={<LoadingSpinner>Loading events...</LoadingSpinner>}>
          <SectionWrapper 
            className="animate-section"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <EventsSection />
          </SectionWrapper>
        </Suspense>

        <Suspense fallback={<LoadingSpinner>Loading previous events...</LoadingSpinner>}>
          <SectionWrapper 
            className="animate-section"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <PreviousEventsSection />
          </SectionWrapper>
        </Suspense>

        <Suspense fallback={<LoadingSpinner>Loading sponsors...</LoadingSpinner>}>
          <SectionWrapper 
            className="animate-section"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <SponsorsSection />
          </SectionWrapper>
        </Suspense>

        <Suspense fallback={<LoadingSpinner>Loading contact...</LoadingSpinner>}>
          <SectionWrapper 
            className="animate-section"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <ContactSection />
          </SectionWrapper>
        </Suspense>
      </HomePageContainer>
    </PageTransition>
  );
};
export default HomePage;