import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import DashboardLayout from './components/DashboardLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import Assets from './pages/Assets';
import Reservations from './pages/Reservations';
import UsersManagement from './pages/UsersManagement';
import Reports from './pages/Reports';

function App() {
  const { user, isLoading, hasUsers } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Loading FleetOps...</p>
        </div>
      </div>
    );
  }

  // If no users exist, show registration page
  if (hasUsers === false) {
    return (
      <Router>
        <Routes>
          <Route path="/signup" element={<SignupPage />} />
          <Route path="*" element={<Navigate to="/signup" replace />} />
        </Routes>
      </Router>
    );
  }

  // If user is authenticated, show dashboard
  if (user) {
    return (
      <Router>
        <DashboardLayout>
          <Routes>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/assets" element={<Assets />} />
            <Route path="/reservations" element={<Reservations />} />
            <Route path="/users" element={<UsersManagement />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </DashboardLayout>
      </Router>
    );
  }

  // If user is not authenticated, show login/signup
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
