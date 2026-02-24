import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SignupPage from './SignupPage'
import * as AuthContext from '../contexts/AuthContext'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

const mockUseAuth = vi.mocked(AuthContext.useAuth)

describe('SignupPage', () => {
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

  it('renders signup form', () => {
    render(<SignupPage />)
    
    expect(screen.getByRole('heading', { name: 'Create Account' })).toBeInTheDocument()
    expect(screen.getByText('Join FleetOps to manage your fleet')).toBeInTheDocument()
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument()
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByLabelText('Confirm Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create Account' })).toBeInTheDocument()
  })

  it('renders logo', () => {
    render(<SignupPage />)
    
    expect(screen.getByText('F')).toBeInTheDocument()
  })

  it('renders terms checkbox', () => {
    render(<SignupPage />)
    
    expect(screen.getByLabelText(/I agree to the/)).toBeInTheDocument()
  })

  it('renders login link', () => {
    render(<SignupPage />)
    
    expect(screen.getByText('Sign in')).toBeInTheDocument()
    expect(screen.getByText(/Already have an account?/)).toBeInTheDocument()
  })

  it('updates name input on change', async () => {
    const user = userEvent.setup()
    render(<SignupPage />)
    
    const nameInput = screen.getByLabelText('Full Name')
    await user.type(nameInput, 'John Doe')
    
    expect(nameInput).toHaveValue('John Doe')
  })

  it('updates email input on change', async () => {
    const user = userEvent.setup()
    render(<SignupPage />)
    
    const emailInput = screen.getByLabelText('Email Address')
    await user.type(emailInput, 'test@example.com')
    
    expect(emailInput).toHaveValue('test@example.com')
  })

  it('updates password input on change', async () => {
    const user = userEvent.setup()
    render(<SignupPage />)
    
    const passwordInput = screen.getByLabelText('Password')
    await user.type(passwordInput, 'mypassword')
    
    expect(passwordInput).toHaveValue('mypassword')
  })

  it('shows error when passwords do not match', async () => {
    const user = userEvent.setup()
    render(<SignupPage />)
    
    await user.type(screen.getByLabelText('Full Name'), 'John Doe')
    await user.type(screen.getByLabelText('Email Address'), 'test@example.com')
    await user.type(screen.getByLabelText('Password'), 'Password123')
    await user.type(screen.getByLabelText('Confirm Password'), 'differentpassword')
    await user.click(screen.getByLabelText(/I agree to the/))
    await user.click(screen.getByRole('button', { name: 'Create Account' }))
    
    await waitFor(() => {
      expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
    })
  })

  it('calls register on form submit with matching passwords', async () => {
    const mockRegister = vi.fn().mockResolvedValue(undefined)
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: vi.fn(),
      register: mockRegister,
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    const user = userEvent.setup()
    render(<SignupPage />)
    
    await user.type(screen.getByLabelText('Full Name'), 'John Doe')
    await user.type(screen.getByLabelText('Email Address'), 'test@example.com')
    await user.type(screen.getByLabelText('Password'), 'Password123')
    await user.type(screen.getByLabelText('Confirm Password'), 'Password123')
    await user.click(screen.getByLabelText(/I agree to the/))
    await user.click(screen.getByRole('button', { name: 'Create Account' }))
    
    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith('John Doe', 'test@example.com', 'Password123')
    })
  })

  it('shows loading state during registration', async () => {
    const mockRegister = vi.fn().mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: vi.fn(),
      register: mockRegister,
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    const user = userEvent.setup()
    render(<SignupPage />)
    
    await user.type(screen.getByLabelText('Full Name'), 'John Doe')
    await user.type(screen.getByLabelText('Email Address'), 'test@example.com')
    await user.type(screen.getByLabelText('Password'), 'Password123')
    await user.type(screen.getByLabelText('Confirm Password'), 'Password123')
    await user.click(screen.getByLabelText(/I agree to the/))
    await user.click(screen.getByRole('button', { name: 'Create Account' }))
    
    expect(screen.getByRole('button', { name: 'Creating Account...' })).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('shows error message on registration failure', async () => {
    const mockRegister = vi.fn().mockRejectedValue({
      response: { data: { message: 'Email already exists' } }
    })
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: vi.fn(),
      register: mockRegister,
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    const user = userEvent.setup()
    render(<SignupPage />)
    
    await user.type(screen.getByLabelText('Full Name'), 'John Doe')
    await user.type(screen.getByLabelText('Email Address'), 'test@example.com')
    await user.type(screen.getByLabelText('Password'), 'Password123')
    await user.type(screen.getByLabelText('Confirm Password'), 'Password123')
    await user.click(screen.getByLabelText(/I agree to the/))
    await user.click(screen.getByRole('button', { name: 'Create Account' }))
    
    await waitFor(() => {
      expect(screen.getByText('Email already exists')).toBeInTheDocument()
    })
  })

  it('shows default error message when no message provided', async () => {
    const mockRegister = vi.fn().mockRejectedValue({})
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: vi.fn(),
      register: mockRegister,
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    const user = userEvent.setup()
    render(<SignupPage />)
    
    await user.type(screen.getByLabelText('Full Name'), 'John Doe')
    await user.type(screen.getByLabelText('Email Address'), 'test@example.com')
    await user.type(screen.getByLabelText('Password'), 'Password123')
    await user.type(screen.getByLabelText('Confirm Password'), 'Password123')
    await user.click(screen.getByLabelText(/I agree to the/))
    await user.click(screen.getByRole('button', { name: 'Create Account' }))
    
    await waitFor(() => {
      expect(screen.getByText('Registration failed. Please try again.')).toBeInTheDocument()
    })
  })

  it('renders footer with copyright', () => {
    render(<SignupPage />)
    
    expect(screen.getByText(/2026 FleetOps/)).toBeInTheDocument()
  })
})
