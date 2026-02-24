import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Sidebar from './Sidebar'
import * as AuthContext from '../contexts/AuthContext'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

const mockUseAuth = vi.mocked(AuthContext.useAuth)

describe('Sidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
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
  })

  it('renders logo and brand', () => {
    render(<Sidebar isOpen={true} onClose={vi.fn()} />)
    
    expect(screen.getByText('FleetOps')).toBeInTheDocument()
    expect(screen.getByText('Asset Management')).toBeInTheDocument()
  })

  it('renders basic menu items for all users', () => {
    render(<Sidebar isOpen={true} onClose={vi.fn()} />)
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Assets')).toBeInTheDocument()
    expect(screen.getByText('Reservations')).toBeInTheDocument()
  })

  it('renders user menu items for admin', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'Admin User', email: 'admin@example.com', role: 'ADMIN' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    render(<Sidebar isOpen={true} onClose={vi.fn()} />)
    
    expect(screen.getByText('Users')).toBeInTheDocument()
    expect(screen.getByText('Reports')).toBeInTheDocument()
  })

  it('renders user menu items for manager', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'Manager User', email: 'manager@example.com', role: 'MANAGER' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    render(<Sidebar isOpen={true} onClose={vi.fn()} />)
    
    expect(screen.getByText('Users')).toBeInTheDocument()
    expect(screen.getByText('Reports')).toBeInTheDocument()
  })

  it('hides user menu items for employee', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'Employee User', email: 'employee@example.com', role: 'EMPLOYEE' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    render(<Sidebar isOpen={true} onClose={vi.fn()} />)
    
    expect(screen.queryByText('Users')).not.toBeInTheDocument()
    expect(screen.queryByText('Reports')).not.toBeInTheDocument()
  })

  it('displays user name and role', () => {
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

    render(<Sidebar isOpen={true} onClose={vi.fn()} />)
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('ADMIN')).toBeInTheDocument()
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

    render(<Sidebar isOpen={true} onClose={vi.fn()} />)
    
    expect(screen.getByText('A')).toBeInTheDocument()
  })

  it('calls logout when sign out button clicked', () => {
    const mockLogout = vi.fn()
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'Test User', email: 'test@example.com', role: 'ADMIN' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: mockLogout,
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    render(<Sidebar isOpen={true} onClose={vi.fn()} />)
    
    fireEvent.click(screen.getByText('Sign Out'))
    
    expect(mockLogout).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when menu item clicked', () => {
    const mockOnClose = vi.fn()
    render(<Sidebar isOpen={true} onClose={mockOnClose} />)
    
    fireEvent.click(screen.getByText('Dashboard'))
    
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  it('renders mobile backdrop when open', () => {
    const { container } = render(<Sidebar isOpen={true} onClose={vi.fn()} />)
    
    const backdrop = container.querySelector('.bg-black.bg-opacity-50')
    expect(backdrop).toBeInTheDocument()
  })

  it('does not render mobile backdrop when closed', () => {
    const { container } = render(<Sidebar isOpen={false} onClose={vi.fn()} />)
    
    const backdrop = container.querySelector('.bg-black.bg-opacity-50')
    expect(backdrop).not.toBeInTheDocument()
  })

  it('calls onClose when backdrop clicked', () => {
    const mockOnClose = vi.fn()
    const { container } = render(<Sidebar isOpen={true} onClose={mockOnClose} />)
    
    const backdrop = container.querySelector('.bg-black.bg-opacity-50')
    if (backdrop) {
      fireEvent.click(backdrop)
    }
    
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  it('renders all menu item links with correct hrefs', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'Admin', email: 'admin@example.com', role: 'ADMIN' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })

    render(<Sidebar isOpen={true} onClose={vi.fn()} />)
    
    expect(screen.getByText('Dashboard').closest('a')).toHaveAttribute('href', '/dashboard')
    expect(screen.getByText('Assets').closest('a')).toHaveAttribute('href', '/assets')
    expect(screen.getByText('Reservations').closest('a')).toHaveAttribute('href', '/reservations')
    expect(screen.getByText('Users').closest('a')).toHaveAttribute('href', '/users')
    expect(screen.getByText('Reports').closest('a')).toHaveAttribute('href', '/reports')
  })
})
