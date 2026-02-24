import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

export default function HomePage() {
  const { hasUsers, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && hasUsers !== undefined) {
      if (hasUsers === false) {
        navigate('/signup');
      } else {
        navigate('/login');
      }
    }
  }, [hasUsers, isLoading, navigate]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Our App</h1>
        <p className="text-lg text-gray-600 mb-8">
          {hasUsers === false 
            ? "Creating your first account..." 
            : "Redirecting to login..."
          }
        </p>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
      </div>
    </div>
  );
}
