import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';

// Animations
const shimmer = keyframes`
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
`;

// Styled Components
const TransitionContainer = styled(motion.div)`
  min-height: 100vh;
  width: 100%;
  position: relative;
  overflow: hidden;
`;

const LoadingOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, 
    rgba(66, 133, 244, 0.95), 
    rgba(219, 68, 55, 0.95)
  );
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  backdrop-filter: blur(20px);
`;

const LoadingContent = styled.div`
  text-align: center;
  color: white;

  .logo {
    font-size: 4rem;
    font-weight: 900;
    margin-bottom: 1rem;
    background: linear-gradient(45deg, white, rgba(255,255,255,0.8));
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .progress-bar {
    width: 200px;
    height: 4px;
    background: rgba(255,255,255,0.3);
    border-radius: 2px;
    overflow: hidden;
    margin: 0 auto;

    .progress-fill {
      height: 100%;
      background: white;
      border-radius: 2px;
      position: relative;
      overflow: hidden;

      &::after {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
        animation: ${shimmer} 1.5s infinite;
      }
    }
  }
`;

// Page transition variants
const pageVariants = {
  initial: {
    opacity: 0,
    y: 20,
    scale: 0.98
  },
  enter: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94],
      staggerChildren: 0.1
    }
  },
  exit: {
    opacity: 0,
    y: -20,
    scale: 1.02,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const slideVariants = {
  slideLeft: {
    initial: { x: '100%' },
    enter: { x: 0 },
    exit: { x: '-100%' }
  },
  slideRight: {
    initial: { x: '-100%' },
    enter: { x: 0 },
    exit: { x: '100%' }
  },
  slideUp: {
    initial: { y: '100%' },
    enter: { y: 0 },
    exit: { y: '-100%' }
  },
  slideDown: {
    initial: { y: '-100%' },
    enter: { y: 0 },
    exit: { y: '100%' }
  }
};

const scaleVariants = {
  initial: {
    opacity: 0,
    scale: 0.8,
    rotateX: 15
  },
  enter: {
    opacity: 1,
    scale: 1,
    rotateX: 0,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  },
  exit: {
    opacity: 0,
    scale: 1.1,
    rotateX: -15,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const morphVariants = {
  initial: {
    clipPath: 'circle(0% at 50% 50%)',
    opacity: 0
  },
  enter: {
    clipPath: 'circle(150% at 50% 50%)',
    opacity: 1,
    transition: {
      duration: 1,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  },
  exit: {
    clipPath: 'circle(0% at 50% 50%)',
    opacity: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

// Loading component
const PageLoader = ({ isLoading }) => (
  <AnimatePresence>
    {isLoading && (
      <LoadingOverlay
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <LoadingContent>
          <motion.div
            className="logo"
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            GDG
          </motion.div>
          
          <div className="progress-bar">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
          </div>
        </LoadingContent>
      </LoadingOverlay>
    )}
  </AnimatePresence>
);

// Main PageTransition component
const PageTransition = ({ 
  children, 
  variant = 'default',
  loading = false,
  className = ''
}) => {
  const location = useLocation();

  const getVariants = () => {
    switch (variant) {
      case 'slide-left':
        return slideVariants.slideLeft;
      case 'slide-right':
        return slideVariants.slideRight;
      case 'slide-up':
        return slideVariants.slideUp;
      case 'slide-down':
        return slideVariants.slideDown;
      case 'scale':
        return scaleVariants;
      case 'morph':
        return morphVariants;
      default:
        return pageVariants;
    }
  };

  return (
    <>
      <PageLoader isLoading={loading} />
      
      <AnimatePresence mode="wait">
        <TransitionContainer
          key={location.pathname}
          variants={getVariants()}
          initial="initial"
          animate="enter"
          exit="exit"
          className={className}
        >
          {children}
        </TransitionContainer>
      </AnimatePresence>
    </>
  );
};

// Higher-order component for wrapping routes
export const withPageTransition = (Component, options = {}) => {
  return (props) => (
    <PageTransition {...options}>
      <Component {...props} />
    </PageTransition>
  );
};

// Hook for programmatic transitions
export const usePageTransition = () => {
  const [isTransitioning, setIsTransitioning] = React.useState(false);
  
  const startTransition = () => setIsTransitioning(true);
  const endTransition = () => setIsTransitioning(false);
  
  return {
    isTransitioning,
    startTransition,
    endTransition
  };
};

export default PageTransition;