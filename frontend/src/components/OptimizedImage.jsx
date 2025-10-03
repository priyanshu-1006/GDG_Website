import React, { useState, useCallback, useRef, useEffect } from 'react';
import styled from 'styled-components';

const ImageWrapper = styled.div`
  position: relative;
  overflow: hidden;
  background-color: ${({ theme }) => theme?.colors?.background?.secondary || '#f0f0f0'};
  transition: all 0.3s ease;
  
  ${({ loading }) => loading && `
    &::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
      animation: shimmer 1.5s infinite;
    }
  `}
  
  @keyframes shimmer {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
`;

const StyledImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: ${({ objectFit }) => objectFit || 'cover'};
  transition: all 0.3s ease;
  opacity: ${({ loaded }) => loaded ? 1 : 0};
  transform: ${({ loaded }) => loaded ? 'scale(1)' : 'scale(1.1)'};
  
  &:hover {
    transform: ${({ loaded, hoverScale }) => loaded ? `scale(${hoverScale || 1.05})` : 'scale(1.1)'};
  }
`;

const ErrorImage = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background-color: ${({ theme }) => theme?.colors?.background?.tertiary || '#e0e0e0'};
  color: ${({ theme }) => theme?.colors?.text?.secondary || '#666'};
  font-size: 0.9rem;
  text-align: center;
  padding: 1rem;
`;

const LoadingPlaceholder = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: ${({ theme }) => theme?.colors?.text?.secondary || '#666'};
  font-size: 0.8rem;
`;

/**
 * OptimizedImage Component
 * 
 * Features:
 * - Lazy loading with Intersection Observer
 * - Loading states with shimmer effect
 * - Error handling with fallback
 * - Callback functions for all states
 * - Responsive image loading
 * - Accessibility features
 * - Performance optimizations
 */
const OptimizedImage = ({
  src,
  alt,
  className,
  style,
  objectFit = 'cover',
  loading = 'lazy',
  placeholder,
  fallbackSrc,
  errorMessage = 'Failed to load image',
  hoverScale = 1.05,
  onLoad,
  onError,
  onLoadStart,
  quality = 80,
  sizes,
  srcSet,
  // Responsive image options
  responsive = false,
  breakpoints = {
    small: 640,
    medium: 1024,
    large: 1440
  },
  ...props
}) => {
  const [loaded, setLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [inView, setInView] = useState(!loading || loading !== 'lazy');
  const imgRef = useRef(null);
  const observerRef = useRef(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (loading === 'lazy' && imgRef.current) {
      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setInView(true);
            observerRef.current?.disconnect();
          }
        },
        {
          threshold: 0.1,
          rootMargin: '50px'
        }
      );

      observerRef.current.observe(imgRef.current);
    }

    return () => {
      observerRef.current?.disconnect();
    };
  }, [loading]);

  // Generate responsive image URLs
  const generateResponsiveUrl = useCallback((baseSrc, width) => {
    if (!responsive || !baseSrc) return baseSrc;
    
    // For external images (like Pexels, Unsplash), add size parameters
    if (baseSrc.includes('pexels.com')) {
      return `${baseSrc}&w=${width}&h=${Math.round(width * 0.6)}&auto=compress&cs=tinysrgb&dpr=2`;
    }
    
    if (baseSrc.includes('unsplash.com')) {
      return `${baseSrc}&w=${width}&h=${Math.round(width * 0.6)}&fit=crop&auto=format&q=${quality}`;
    }
    
    // For Cloudinary or other CDNs, implement URL transformation
    if (baseSrc.includes('cloudinary.com')) {
      return baseSrc.replace('/upload/', `/upload/w_${width},h_${Math.round(width * 0.6)},c_fill,q_${quality},f_auto/`);
    }
    
    return baseSrc;
  }, [responsive, quality]);

  // Generate srcSet for responsive images
  const generateSrcSet = useCallback(() => {
    if (!responsive || !src) return srcSet;
    
    const sizes = [
      { width: breakpoints.small, descriptor: '640w' },
      { width: breakpoints.medium, descriptor: '1024w' },
      { width: breakpoints.large, descriptor: '1440w' }
    ];
    
    return sizes
      .map(({ width, descriptor }) => `${generateResponsiveUrl(src, width)} ${descriptor}`)
      .join(', ');
  }, [src, responsive, breakpoints, generateResponsiveUrl, srcSet]);

  // Handle image load start
  const handleLoadStart = useCallback(() => {
    setIsLoading(true);
    setError(false);
    onLoadStart?.();
  }, [onLoadStart]);

  // Handle image load success
  const handleLoad = useCallback((event) => {
    setLoaded(true);
    setIsLoading(false);
    setError(false);
    
    // Performance tracking
    if (window.performance && window.performance.mark) {
      window.performance.mark(`image-loaded-${src}`);
    }
    
    onLoad?.(event);
  }, [onLoad, src]);

  // Handle image load error
  const handleError = useCallback((event) => {
    setIsLoading(false);
    setError(true);
    
    // Try fallback image if available
    if (fallbackSrc && event.target.src !== fallbackSrc) {
      event.target.src = fallbackSrc;
      return;
    }
    
    onError?.(event);
  }, [onError, fallbackSrc]);

  // Determine the image source to use
  const imageSrc = inView ? (responsive ? generateResponsiveUrl(src, 1024) : src) : placeholder;
  const imageSrcSet = inView ? generateSrcSet() : undefined;

  if (error && !fallbackSrc) {
    return (
      <ImageWrapper className={className} style={style} ref={imgRef}>
        <ErrorImage>
          <div>
            <div>⚠️</div>
            <div>{errorMessage}</div>
          </div>
        </ErrorImage>
      </ImageWrapper>
    );
  }

  return (
    <ImageWrapper 
      className={className} 
      style={style} 
      loading={isLoading}
      ref={imgRef}
    >
      {isLoading && !loaded && (
        <LoadingPlaceholder>
          Loading...
        </LoadingPlaceholder>
      )}
      
      {inView && (
        <StyledImage
          src={imageSrc}
          srcSet={imageSrcSet}
          sizes={sizes || (responsive ? '(max-width: 640px) 640px, (max-width: 1024px) 1024px, 1440px' : undefined)}
          alt={alt}
          loaded={loaded}
          objectFit={objectFit}
          hoverScale={hoverScale}
          onLoad={handleLoad}
          onError={handleError}
          onLoadStart={handleLoadStart}
          loading={loading}
          decoding="async"
          {...props}
        />
      )}
    </ImageWrapper>
  );
};

export default OptimizedImage;

// Hook for preloading images
export const useImagePreloader = () => {
  const [loadedImages, setLoadedImages] = useState(new Set());
  
  const preloadImage = useCallback((src, callback) => {
    if (loadedImages.has(src)) {
      callback?.(true);
      return;
    }
    
    const img = new Image();
    img.onload = () => {
      setLoadedImages(prev => new Set([...prev, src]));
      callback?.(true);
    };
    img.onerror = () => {
      callback?.(false);
    };
    img.src = src;
  }, [loadedImages]);
  
  const preloadImages = useCallback((srcArray, onComplete) => {
    let loaded = 0;
    const total = srcArray.length;
    
    if (total === 0) {
      onComplete?.(true);
      return;
    }
    
    srcArray.forEach(src => {
      preloadImage(src, (success) => {
        loaded++;
        if (loaded === total) {
          onComplete?.(true);
        }
      });
    });
  }, [preloadImage]);
  
  return { preloadImage, preloadImages, loadedImages };
};

// Higher-order component for lazy loading
export const withLazyLoading = (WrappedComponent) => {
  return React.forwardRef((props, ref) => {
    const [inView, setInView] = useState(false);
    const elementRef = useRef(null);
    
    useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
        },
        { threshold: 0.1, rootMargin: '100px' }
      );
      
      if (elementRef.current) {
        observer.observe(elementRef.current);
      }
      
      return () => observer.disconnect();
    }, []);
    
    return (
      <div ref={elementRef}>
        {inView && <WrappedComponent {...props} ref={ref} />}
      </div>
    );
  });
};