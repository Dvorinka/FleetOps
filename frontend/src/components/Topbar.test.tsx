import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Topbar from './Topbar'
import * as AuthContext from '../contexts/AuthContext'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

const mockUseAuth = vi.mocked(AuthContext.useAuth)

describe('Topbar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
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
  })

  it('renders page title', () => {
    render(<Topbar onMenuClick={vi.fn()} />)
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
  })

  it('displays user name', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'John Doe', email: 'john@example.com', role: 'ADMIN' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    render(<Topbar onMenuClick={vi.fn()} />)
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('displays user role', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'Test User', email: 'test@example.com', role: 'MANAGER' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    render(<Topbar onMenuClick={vi.fn()} />)
    
    expect(screen.getByText('MANAGER')).toBeInTheDocument()
  })

  it('displays user initial in avatar', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'Alice Smith', email: 'alice@example.com', role: 'EMPLOYEE' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    render(<Topbar onMenuClick={vi.fn()} />)
    
    expect(screen.getByText('A')).toBeInTheDocument()
  })

  it('calls onMenuClick when menu button clicked', () => {
    const mockOnMenuClick = vi.fn()
    render(<Topbar onMenuClick={mockOnMenuClick} />)
    
    const buttons = screen.getAllByRole('button')
    fireEvent.click(buttons[0])
    
    expect(mockOnMenuClick).toHaveBeenCalledTimes(1)
  })

  it('renders notification button', () => {
    render(<Topbar onMenuClick={vi.fn()} />)
    
    const notificationButtons = screen.getAllByRole('button')
    expect(notificationButtons.length).toBeGreaterThan(1)
  })

  it('renders notification indicator', () => {
    const { container } = render(<Topbar onMenuClick={vi.fn()} />)
    
    const indicator = container.querySelector('.bg-primary.rounded-full')
    expect(indicator).toBeInTheDocument()
  })

  it('renders mobile menu button', () => {
    render(<Topbar onMenuClick={vi.fn()} />)
    
    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThanOrEqual(2)
  })

  it('renders user avatar section', () => {
    const { container } = render(<Topbar onMenuClick={vi.fn()} />)
    
    const avatar = container.querySelector('.w-10.h-10.bg-primary.rounded-full')
    expect(avatar).toBeInTheDocument()
  })
})
