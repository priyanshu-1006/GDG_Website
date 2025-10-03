import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { useToast } from '../components/ToastProvider';

const AuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginWithToken } = useAuth();
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    const handleOAuthCallback = async () => {
      const token = searchParams.get('token');
      const provider = searchParams.get('provider');
      const error = searchParams.get('error');

      if (error) {
        let errorMessage = 'Authentication failed';
        switch (error) {
          case 'oauth_failed':
            errorMessage = 'OAuth authentication failed. Please try again.';
            break;
          case 'token_generation_failed':
            errorMessage = 'Failed to generate authentication token.';
            break;
          default:
            errorMessage = 'An unexpected error occurred during authentication.';
        }
        
        showError(errorMessage);
        navigate('/auth');
        return;
      }

      if (token) {
        try {
          // Login with the token received from OAuth
          await loginWithToken(token);
          
          showSuccess(`Successfully logged in with ${provider}!`, {
            description: 'Welcome to GDG-MMMUT'
          });
          
          // Redirect to intended page or dashboard
          const intendedPath = localStorage.getItem('intendedPath') || '/dashboard';
          localStorage.removeItem('intendedPath');
          navigate(intendedPath);
          
        } catch (error) {
          console.error('OAuth login error:', error);
          showError('Failed to complete login. Please try again.');
          navigate('/auth');
        }
      } else {
        showError('No authentication token received.');
        navigate('/auth');
      }
    };

    handleOAuthCallback();
  }, [searchParams, navigate, loginWithToken, showSuccess, showError]);

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      flexDirection: 'column',
      gap: '1rem'
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        border: '4px solid #f3f3f3',
        borderTop: '4px solid #4285f4',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
      }}></div>
      <p>Completing authentication...</p>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AuthCallback;
