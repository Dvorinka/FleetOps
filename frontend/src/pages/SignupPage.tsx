import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { validationRules, validateField, type FieldValidationState, initializeValidationState } from '../utils/validation';

export default function SignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldValidationState>(
    initializeValidationState(['name', 'email', 'password', 'confirmPassword'])
  );
  const { register } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'name') {
      const result = validateField(value, validationRules.name);
      setFieldErrors(prev => ({
        ...prev,
        name: { isValid: result.isValid, error: result.errors[0] || null, touched: true }
      }));
    } else if (name === 'email') {
      const result = validateField(value, validationRules.email);
      setFieldErrors(prev => ({
        ...prev,
        email: { isValid: result.isValid, error: result.errors[0] || null, touched: true }
      }));
    } else if (name === 'password') {
      const result = validateField(value, validationRules.password);
      setFieldErrors(prev => ({
        ...prev,
        password: { isValid: result.isValid, error: result.errors[0] || null, touched: true }
      }));
    } else if (name === 'confirmPassword') {
      const passwordsMatch = value === formData.password;
      setFieldErrors(prev => ({
        ...prev,
        confirmPassword: { 
          isValid: passwordsMatch, 
          error: passwordsMatch ? null : 'Passwords do not match', 
          touched: true 
        }
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nameResult = validateField(formData.name, validationRules.name);
    const emailResult = validateField(formData.email, validationRules.email);
    const passwordResult = validateField(formData.password, validationRules.password);
    const passwordsMatch = formData.password === formData.confirmPassword;

    setFieldErrors({
      name: { isValid: nameResult.isValid, error: nameResult.errors[0] || null, touched: true },
      email: { isValid: emailResult.isValid, error: emailResult.errors[0] || null, touched: true },
      password: { isValid: passwordResult.isValid, error: passwordResult.errors[0] || null, touched: true },
      confirmPassword: { 
        isValid: passwordsMatch, 
        error: passwordsMatch ? null : 'Passwords do not match', 
        touched: true 
      }
    });

    if (!nameResult.isValid || !emailResult.isValid || !passwordResult.isValid || !passwordsMatch) {
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await register(formData.name, formData.email, formData.password);
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      setError(axiosError.response?.data?.message || 'Registration failed. Please try again.');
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
          <h1 className="text-3xl font-bold text-textPrimary">Create Account</h1>
          <p className="text-gray-600 mt-2">Join FleetOps to manage your fleet</p>
        </div>
        
        {/* Registration Form */}
        <div className="bg-elementBg border border-borderSoft rounded-2xl p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}
            
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-textPrimary mb-2">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white ${
                  fieldErrors.name.touched && !fieldErrors.name.isValid ? 'border-red-500' : 'border-borderSoft'
                }`}
                placeholder="Enter your full name"
                required
              />
              {fieldErrors.name.touched && fieldErrors.name.error && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.name.error}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-textPrimary mb-2">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white ${
                  fieldErrors.email.touched && !fieldErrors.email.isValid ? 'border-red-500' : 'border-borderSoft'
                }`}
                placeholder="Enter your email"
                required
              />
              {fieldErrors.email.touched && fieldErrors.email.error && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.email.error}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-textPrimary mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white ${
                  fieldErrors.password.touched && !fieldErrors.password.isValid ? 'border-red-500' : 'border-borderSoft'
                }`}
                placeholder="Create a password"
                required
              />
              {fieldErrors.password.touched && fieldErrors.password.error && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.password.error}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-textPrimary mb-2">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white ${
                  fieldErrors.confirmPassword.touched && !fieldErrors.confirmPassword.isValid ? 'border-red-500' : 'border-borderSoft'
                }`}
                placeholder="Confirm your password"
                required
              />
              {fieldErrors.confirmPassword.touched && fieldErrors.confirmPassword.error && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.confirmPassword.error}</p>
              )}
            </div>
            
            <div className="flex items-center">
              <input
                id="terms"
                type="checkbox"
                className="h-4 w-4 text-primary focus:ring-primary border-borderSoft rounded"
                required
              />
              <label htmlFor="terms" className="ml-2 block text-sm text-textPrimary">
                I agree to the{' '}
                <a href="#" className="text-primary hover:underline">
                  Terms and Conditions
                </a>
              </label>
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-white py-3 rounded-xl hover:bg-buttonHover transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <a href="/login" className="text-primary hover:underline font-medium">
                Sign in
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
