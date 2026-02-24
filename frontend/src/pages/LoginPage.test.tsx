import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginPage from './LoginPage'
import * as AuthContext from '../contexts/AuthContext'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

const mockUseAuth = vi.mocked(AuthContext.useAuth)

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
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
  })

  it('renders login form', () => {
    render(<LoginPage />)
    
    expect(screen.getByText('Welcome Back')).toBeInTheDocument()
    expect(screen.getByText('Sign in to your FleetOps account')).toBeInTheDocument()
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument()
  })

  it('renders logo', () => {
    render(<LoginPage />)
    
    expect(screen.getByText('F')).toBeInTheDocument()
  })

  it('renders forgot password link', () => {
    render(<LoginPage />)
    
    expect(screen.getByText('Forgot password?')).toBeInTheDocument()
  })

  it('renders signup link', () => {
    render(<LoginPage />)
    
    expect(screen.getByText('Sign up')).toBeInTheDocument()
    expect(screen.getByText(/Don't have an account?/)).toBeInTheDocument()
  })

  it('renders remember me checkbox', () => {
    render(<LoginPage />)
    
    expect(screen.getByLabelText('Remember me')).toBeInTheDocument()
  })

  it('updates email input on change', async () => {
    const user = userEvent.setup()
    render(<LoginPage />)
    
    const emailInput = screen.getByLabelText('Email Address')
    await user.type(emailInput, 'test@example.com')
    
    expect(emailInput).toHaveValue('test@example.com')
  })

  it('updates password input on change', async () => {
    const user = userEvent.setup()
    render(<LoginPage />)
    
    const passwordInput = screen.getByLabelText('Password')
    await user.type(passwordInput, 'mypassword')
    
    expect(passwordInput).toHaveValue('mypassword')
  })

  it('calls login on form submit', async () => {
    const mockLogin = vi.fn().mockResolvedValue(undefined)
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: mockLogin,
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    const user = userEvent.setup()
    render(<LoginPage />)
    
    await user.type(screen.getByLabelText('Email Address'), 'test@example.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Sign In' }))
    
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123')
    })
  })

  it('shows loading state during login', async () => {
    const mockLogin = vi.fn().mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: mockLogin,
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    const user = userEvent.setup()
    render(<LoginPage />)
    
    await user.type(screen.getByLabelText('Email Address'), 'test@example.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Sign In' }))
    
    expect(screen.getByRole('button', { name: 'Signing in...' })).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('shows error message on login failure', async () => {
    const mockLogin = vi.fn().mockRejectedValue({
      response: { data: { message: 'Invalid credentials' } }
    })
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: mockLogin,
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    const user = userEvent.setup()
    render(<LoginPage />)
    
    await user.type(screen.getByLabelText('Email Address'), 'test@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrongpassword')
    await user.click(screen.getByRole('button', { name: 'Sign In' }))
    
    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument()
    })
  })

  it('shows default error message when no message provided', async () => {
    const mockLogin = vi.fn().mockRejectedValue({})
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: mockLogin,
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    const user = userEvent.setup()
    render(<LoginPage />)
    
    await user.type(screen.getByLabelText('Email Address'), 'test@example.com')
    await user.type(screen.getByLabelText('Password'), 'password')
    await user.click(screen.getByRole('button', { name: 'Sign In' }))
    
    await waitFor(() => {
      expect(screen.getByText('Login failed. Please try again.')).toBeInTheDocument()
    })
  })

  it('disables submit button while loading', async () => {
    const mockLogin = vi.fn().mockImplementation(() => new Promise(() => {}))
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: mockLogin,
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    const user = userEvent.setup()
    render(<LoginPage />)
    
    await user.type(screen.getByLabelText('Email Address'), 'test@example.com')
    await user.type(screen.getByLabelText('Password'), 'password')
    await user.click(screen.getByRole('button', { name: 'Sign In' }))
    
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('renders footer with copyright', () => {
    render(<LoginPage />)
    
    expect(screen.getByText(/2026 FleetOps/)).toBeInTheDocument()
  })
})
