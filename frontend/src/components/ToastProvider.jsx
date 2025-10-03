import React, { createContext, useContext, useState, useCallback } from 'react';
import styled, { keyframes } from 'styled-components';
import { createPortal } from 'react-dom';

// Toast Context
const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

// Animations
const slideInRight = keyframes`
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
`;

const slideOutRight = keyframes`
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
`;

const progressBar = keyframes`
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
`;

// Styled Components
const ToastContainer = styled.div`
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-width: 400px;
  
  @media (max-width: 768px) {
    top: 0.5rem;
    right: 0.5rem;
    left: 0.5rem;
    max-width: none;
  }
`;

const ToastWrapper = styled.div`
  position: relative;
  background: ${({ theme, type }) => {
    switch (type) {
      case 'success': return theme?.colors?.success || '#10B981';
      case 'error': return theme?.colors?.error || '#EF4444';
      case 'warning': return theme?.colors?.warning || '#F59E0B';
      case 'info': return theme?.colors?.info || '#3B82F6';
      default: return theme?.colors?.background?.secondary || '#FFFFFF';
    }
  }};
  color: ${({ type, theme }) => 
    type === 'default' 
      ? theme?.colors?.text?.primary || '#000000'
      : '#FFFFFF'
  };
  border-radius: 8px;
  padding: 1rem 1.25rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  border: 1px solid ${({ theme, type }) => {
    switch (type) {
      case 'success': return theme?.colors?.success || '#10B981';
      case 'error': return theme?.colors?.error || '#EF4444';
      case 'warning': return theme?.colors?.warning || '#F59E0B';
      case 'info': return theme?.colors?.info || '#3B82F6';
      default: return theme?.colors?.border || '#E5E7EB';
    }
  }};
  
  animation: ${({ isClosing }) => isClosing ? slideOutRight : slideInRight} 0.3s ease-out;
  
  &:hover {
    transform: translateX(-4px);
    transition: transform 0.2s ease;
  }
`;

const ToastContent = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
`;

const ToastIcon = styled.div`
  font-size: 1.25rem;
  flex-shrink: 0;
  margin-top: 0.125rem;
`;

const ToastText = styled.div`
  flex: 1;
`;

const ToastTitle = styled.div`
  font-weight: 600;
  font-size: 0.875rem;
  margin-bottom: ${({ hasDescription }) => hasDescription ? '0.25rem' : '0'};
`;

const ToastDescription = styled.div`
  font-size: 0.8rem;
  opacity: 0.9;
  line-height: 1.4;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  opacity: 0.7;
  flex-shrink: 0;
  
  &:hover {
    opacity: 1;
    background: rgba(255, 255, 255, 0.1);
  }
`;

const ProgressBar = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 0 0 8px 8px;
  animation: ${progressBar} ${({ duration }) => duration}ms linear;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 0.75rem;
`;

const ActionButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: inherit;
  padding: 0.375rem 0.75rem;
  border-radius: 4px;
  font-size: 0.8rem;
  cursor: pointer;
  transition: background 0.2s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

// Toast Icons
const getToastIcon = (type) => {
  switch (type) {
    case 'success': return '✅';
    case 'error': return '❌';
    case 'warning': return '⚠️';
    case 'info': return 'ℹ️';
    default: return '📝';
  }
};

// Individual Toast Component
const Toast = ({ toast, onClose }) => {
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => onClose(toast.id), 300);
  }, [toast.id, onClose]);

  const handleAction = useCallback((action) => {
    action.handler?.();
    if (action.closeOnClick !== false) {
      handleClose();
    }
  }, [handleClose]);

  return (
    <ToastWrapper type={toast.type} isClosing={isClosing}>
      <ToastContent>
        <ToastIcon>{getToastIcon(toast.type)}</ToastIcon>
        <ToastText>
          <ToastTitle hasDescription={!!toast.description}>
            {toast.title}
          </ToastTitle>
          {toast.description && (
            <ToastDescription>{toast.description}</ToastDescription>
          )}
          {toast.actions && (
            <ActionButtons>
              {toast.actions.map((action, index) => (
                <ActionButton
                  key={index}
                  onClick={() => handleAction(action)}
                >
                  {action.label}
                </ActionButton>
              ))}
            </ActionButtons>
          )}
        </ToastText>
        <CloseButton onClick={handleClose}>
          ✕
        </CloseButton>
      </ToastContent>
      {toast.showProgress && toast.duration && (
        <ProgressBar duration={toast.duration} />
      )}
    </ToastWrapper>
  );
};

// Toast Provider Component
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((title, type = 'default', options = {}) => {
    const id = Date.now() + Math.random();
    const toast = {
      id,
      title,
      type,
      description: options.description,
      duration: options.duration || 5000,
      showProgress: options.showProgress !== false,
      actions: options.actions,
      ...options
    };

    setToasts(prev => [...prev, toast]);

    // Auto-remove toast after duration
    if (toast.duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, toast.duration);
    }

    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  // Convenience methods
  const showSuccess = useCallback((title, options) => 
    showToast(title, 'success', options), [showToast]);
  
  const showError = useCallback((title, options) => 
    showToast(title, 'error', options), [showToast]);
  
  const showWarning = useCallback((title, options) => 
    showToast(title, 'warning', options), [showToast]);
  
  const showInfo = useCallback((title, options) => 
    showToast(title, 'info', options), [showToast]);

  // Global toast function for keyboard shortcuts
  React.useEffect(() => {
    window.showToast = showToast;
    return () => {
      delete window.showToast;
    };
  }, [showToast]);

  const contextValue = {
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    removeToast,
    clearAllToasts,
    toasts
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {toasts.length > 0 &&
        createPortal(
          <ToastContainer>
            {toasts.map(toast => (
              <Toast
                key={toast.id}
                toast={toast}
                onClose={removeToast}
              />
            ))}
          </ToastContainer>,
          document.body
        )
      }
    </ToastContext.Provider>
  );
};

// Hook for toast with common patterns
export const useToastNotifications = () => {
  const { showSuccess, showError, showWarning, showInfo } = useToast();

  const notifySuccess = useCallback((message, options) => {
    return showSuccess(message, {
      duration: 3000,
      ...options
    });
  }, [showSuccess]);

  const notifyError = useCallback((message, options) => {
    return showError(message, {
      duration: 5000,
      ...options
    });
  }, [showError]);

  const notifyLoading = useCallback((message, options) => {
    return showInfo(message, {
      duration: 0, // Persistent until manually closed
      showProgress: false,
      ...options
    });
  }, [showInfo]);

  const notifyFormValidation = useCallback((errors) => {
    if (Array.isArray(errors)) {
      errors.forEach(error => {
        showError(error, { duration: 4000 });
      });
    } else {
      showError(errors, { duration: 4000 });
    }
  }, [showError]);

  return {
    notifySuccess,
    notifyError,
    notifyLoading,
    notifyFormValidation
  };
};

export default ToastProvider;