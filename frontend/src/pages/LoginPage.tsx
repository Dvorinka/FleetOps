import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { validationRules, validateField, type FieldValidationState, initializeValidationState } from '../utils/validation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldValidationState>(
    initializeValidationState(['email', 'password'])
  );
  const { login } = useAuth();

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    setFieldErrors(prev => ({
      ...prev,
      email: {
        isValid: validateField(value, validationRules.email).isValid,
        error: null,
        touched: true
      }
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    setFieldErrors(prev => ({
      ...prev,
      password: {
        isValid: value.length >= 8,
        error: null,
        touched: true
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const emailResult = validateField(email, validationRules.email);
    if (!emailResult.isValid) {
      setFieldErrors(prev => ({
        ...prev,
        email: { isValid: false, error: emailResult.errors[0], touched: true }
      }));
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await login(email, password);
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      setError(axiosError.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4">
            <span className="text-2xl font-bold text-white">F</span>
          </div>
          <h1 className="text-3xl font-bold text-textPrimary">Welcome Back</h1>
          <p className="text-gray-600 mt-2">Sign in to your FleetOps account</p>
        </div>
        
        {/* Login Form */}
        <div className="bg-elementBg border border-borderSoft rounded-2xl p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-textPrimary mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={handleEmailChange}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white ${
                  fieldErrors.email.touched && !fieldErrors.email.isValid ? 'border-red-500' : 'border-borderSoft'
                }`}
                placeholder="Enter your email"
                required
              />
              {fieldErrors.email.touched && !fieldErrors.email.isValid && (
                <p className="mt-1 text-sm text-red-600">Please enter a valid email address</p>
              )}
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-textPrimary mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={handlePasswordChange}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white ${
                  fieldErrors.password.touched && !fieldErrors.password.isValid ? 'border-red-500' : 'border-borderSoft'
                }`}
                placeholder="Enter your password"
                required
              />
              {fieldErrors.password.touched && !fieldErrors.password.isValid && (
                <p className="mt-1 text-sm text-red-600">Password must be at least 8 characters</p>
              )}
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember"
                  type="checkbox"
                  className="h-4 w-4 text-primary focus:ring-primary border-borderSoft rounded"
                />
                <label htmlFor="remember" className="ml-2 block text-sm text-textPrimary">
                  Remember me
                </label>
              </div>
              <a href="#" className="text-sm text-primary hover:underline">
                Forgot password?
              </a>
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-white py-3 rounded-xl hover:bg-buttonHover transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <a href="/signup" className="text-primary hover:underline font-medium">
                Sign up
              </a>
            </p>
          </div>
        </div>
        
        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>&copy; 2026 FleetOps. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
