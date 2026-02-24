import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import App from './App'
import * as AuthContext from './contexts/AuthContext'

vi.mock('./contexts/AuthContext', () => ({
  useAuth: vi.fn(),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock('./components/DashboardLayout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div data-testid="dashboard-layout">{children}</div>,
}))

vi.mock('./pages/HomePage', () => ({
  default: () => <div data-testid="home-page">Home Page</div>,
}))

vi.mock('./pages/LoginPage', () => ({
  default: () => <div data-testid="login-page">Login Page</div>,
}))

vi.mock('./pages/SignupPage', () => ({
  default: () => <div data-testid="signup-page">Signup Page</div>,
}))

vi.mock('./pages/DashboardPage', () => ({
  default: () => <div data-testid="dashboard-page">Dashboard Page</div>,
}))

vi.mock('./pages/Assets', () => ({
  default: () => <div data-testid="assets-page">Assets Page</div>,
}))

vi.mock('./pages/Reservations', () => ({
  default: () => <div data-testid="reservations-page">Reservations Page</div>,
}))

vi.mock('./pages/UsersManagement', () => ({
  default: () => <div data-testid="users-page">Users Page</div>,
}))

vi.mock('./pages/Reports', () => ({
  default: () => <div data-testid="reports-page">Reports Page</div>,
}))

const mockUseAuth = vi.mocked(AuthContext.useAuth)

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('shows loading spinner when isLoading is true', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: true,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })
    
    render(<App />)
    
    expect(screen.getByText('Loading FleetOps...')).toBeInTheDocument()
  })

  it('redirects to signup when hasUsers is false', async () => {
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: false,
      checkHasUsers: vi.fn(),
    })
    
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByTestId('signup-page')).toBeInTheDocument()
    })
  })

  it('shows dashboard layout when user is authenticated', async () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'Test User', email: 'test@example.com', role: 'ADMIN' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })
    
    window.history.pushState({}, '', '/dashboard')
    
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByTestId('dashboard-layout')).toBeInTheDocument()
      expect(screen.getByTestId('dashboard-page')).toBeInTheDocument()
    })
  })

  it('shows login page when user is not authenticated and hasUsers is true', async () => {
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })
    
    window.history.pushState({}, '', '/login')
    
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByTestId('login-page')).toBeInTheDocument()
    })
  })

  it('shows home page at root when not authenticated', async () => {
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })
    
    window.history.pushState({}, '', '/')
    
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByTestId('home-page')).toBeInTheDocument()
    })
  })

  it('shows assets page when authenticated at /assets', async () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'Test User', email: 'test@example.com', role: 'EMPLOYEE' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })
    
    window.history.pushState({}, '', '/assets')
    
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByTestId('assets-page')).toBeInTheDocument()
    })
  })

  it('shows reservations page when authenticated at /reservations', async () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'Test User', email: 'test@example.com', role: 'EMPLOYEE' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })
    
    window.history.pushState({}, '', '/reservations')
    
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByTestId('reservations-page')).toBeInTheDocument()
    })
  })
})
