import React from 'react';
import styled, { keyframes, css } from 'styled-components';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

// Animations
const shimmer = keyframes`
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

const glow = keyframes`
  0%, 100% { box-shadow: 0 0 20px rgba(66, 133, 244, 0.3); }
  50% { box-shadow: 0 0 30px rgba(66, 133, 244, 0.6); }
`;

const ripple = keyframes`
  0% {
    transform: scale(0);
    opacity: 1;
  }
  100% {
    transform: scale(4);
    opacity: 0;
  }
`;

// Base Button Styles
const BaseButton = styled(motion.button)`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-family: inherit;
  font-weight: 600;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  user-select: none;
  
  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  &:focus {
    outline: none;
  }
`;

// Size variants
const sizeVariants = {
  sm: css`
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
    border-radius: 8px;
  `,
  md: css`
    padding: 0.75rem 1.5rem;
    font-size: 1rem;
    border-radius: 10px;
  `,
  lg: css`
    padding: 1rem 2rem;
    font-size: 1.125rem;
    border-radius: 12px;
  `,
  xl: css`
    padding: 1.25rem 2.5rem;
    font-size: 1.25rem;
    border-radius: 15px;
  `
};

// Primary Button
const PrimaryButton = styled(BaseButton)`
  ${({ size }) => sizeVariants[size || 'md']}
  
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.primary.blue}, 
    ${({ theme }) => theme.colors.primary.red}
  );
  color: white;
  box-shadow: 0 4px 15px rgba(66, 133, 244, 0.3);

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(66, 133, 244, 0.4);
  }

  &:active {
    transform: translateY(0);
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

  ${({ glow: glowProp }) => glowProp && css`
    animation: ${glow} 2s ease infinite;
  `}
`;

// Secondary Button
const SecondaryButton = styled(BaseButton)`
  ${({ size }) => sizeVariants[size || 'md']}
  
  background: transparent;
  color: ${({ theme }) => theme.colors.primary.blue};
  border: 2px solid ${({ theme }) => theme.colors.primary.blue};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.primary.blue};
    color: white;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(66, 133, 244, 0.3);
  }
`;

// Ghost Button
const GhostButton = styled(BaseButton)`
  ${({ size }) => sizeVariants[size || 'md']}
  
  background: transparent;
  color: ${({ theme }) => theme.colors.text.primary};
  border: 1px solid rgba(255, 255, 255, 0.2);

  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.1);
    border-color: ${({ theme }) => theme.colors.primary.blue};
    transform: translateY(-2px);
  }
`;

// Glass Button
const GlassButton = styled(BaseButton)`
  ${({ size }) => sizeVariants[size || 'md']}
  
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: ${({ theme }) => theme.colors.text.primary};

  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.15);
    border-color: ${({ theme }) => theme.colors.primary.blue};
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  }
`;

// Gradient Button
const GradientButton = styled(BaseButton)`
  ${({ size }) => sizeVariants[size || 'md']}
  
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.primary.blue}, 
    ${({ theme }) => theme.colors.primary.red},
    ${({ theme }) => theme.colors.primary.yellow},
    ${({ theme }) => theme.colors.primary.green}
  );
  background-size: 400% 400%;
  color: white;
  animation: ${shimmer} 3s ease infinite;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(66, 133, 244, 0.4);
    animation-duration: 1s;
  }
`;

// Neon Button
const NeonButton = styled(BaseButton)`
  ${({ size }) => sizeVariants[size || 'md']}
  
  background: transparent;
  color: ${({ theme }) => theme.colors.primary.blue};
  border: 2px solid ${({ theme }) => theme.colors.primary.blue};
  text-shadow: 0 0 10px ${({ theme }) => theme.colors.primary.blue};
  box-shadow: 
    inset 0 0 10px rgba(66, 133, 244, 0.1),
    0 0 20px rgba(66, 133, 244, 0.3);

  &:hover:not(:disabled) {
    background: rgba(66, 133, 244, 0.1);
    box-shadow: 
      inset 0 0 20px rgba(66, 133, 244, 0.2),
      0 0 30px rgba(66, 133, 244, 0.6);
    transform: translateY(-2px);
  }
`;

// Ripple Effect
const RippleEffect = styled.span`
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.6);
  animation: ${ripple} 0.6s linear;
  pointer-events: none;
`;

// Loading Spinner
const LoadingSpinner = styled(motion.div)`
  display: flex;
  align-items: center;
  justify-content: center;
`;

// Main Button Component
const ModernButton = React.forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  rippleEffect = true,
  glow = false,
  icon,
  iconPosition = 'left',
  onClick,
  className,
  ...props
}, ref) => {
  const [ripples, setRipples] = React.useState([]);

  const addRipple = (event) => {
    if (!rippleEffect || disabled || loading) return;

    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    const newRipple = {
      x,
      y,
      size,
      id: Date.now()
    };

    setRipples(prev => [...prev, newRipple]);

    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== newRipple.id));
    }, 600);
  };

  const handleClick = (event) => {
    addRipple(event);
    if (onClick && !disabled && !loading) {
      onClick(event);
    }
  };

  const getButtonComponent = () => {
    switch (variant) {
      case 'secondary':
        return SecondaryButton;
      case 'ghost':
        return GhostButton;
      case 'glass':
        return GlassButton;
      case 'gradient':
        return GradientButton;
      case 'neon':
        return NeonButton;
      default:
        return PrimaryButton;
    }
  };

  const ButtonComponent = getButtonComponent();

  const buttonVariants = {
    initial: { scale: 1 },
    hover: { scale: 1.02 },
    tap: { scale: 0.98 }
  };

  return (
    <ButtonComponent
      ref={ref}
      size={size}
      disabled={disabled || loading}
      onClick={handleClick}
      className={className}
      glow={glow}
      variants={buttonVariants}
      initial="initial"
      whileHover="hover"
      whileTap="tap"
      {...props}
    >
      {loading && (
        <LoadingSpinner
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <Loader2 size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />
        </LoadingSpinner>
      )}
      
      {!loading && icon && iconPosition === 'left' && icon}
      
      {!loading && children}
      
      {!loading && icon && iconPosition === 'right' && icon}

      {ripples.map(ripple => (
        <RippleEffect
          key={ripple.id}
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size
          }}
        />
      ))}
    </ButtonComponent>
  );
});

ModernButton.displayName = 'ModernButton';

// Button Group Component
const ButtonGroupContainer = styled.div`
  display: inline-flex;
  border-radius: 12px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);

  & > button {
    border-radius: 0;
    border-right: 1px solid rgba(255, 255, 255, 0.1);

    &:last-child {
      border-right: none;
    }

    &:hover {
      transform: none;
      z-index: 1;
    }
  }
`;

export const ButtonGroup = ({ children, className, ...props }) => (
  <ButtonGroupContainer className={className} {...props}>
    {children}
  </ButtonGroupContainer>
);

// Floating Action Button
export const FloatingActionButton = styled(PrimaryButton)`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  padding: 0;
  z-index: 100;
  box-shadow: 0 8px 25px rgba(66, 133, 244, 0.4);

  &:hover {
    transform: translateY(-3px) scale(1.05);
    box-shadow: 0 12px 35px rgba(66, 133, 244, 0.5);
  }
`;

// Icon Button
export const IconButton = styled(BaseButton)`
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: ${({ theme }) => theme.colors.text.primary};

  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.15);
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  }
`;

export default ModernButton;