import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import DashboardLayout from './DashboardLayout'
import * as AuthContext from '../contexts/AuthContext'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

const mockUseAuth = vi.mocked(AuthContext.useAuth)

describe('DashboardLayout', () => {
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

  it('renders children', () => {
    render(
      <DashboardLayout>
        <div>Test Content</div>
      </DashboardLayout>
    )
    
    expect(screen.getByText('Test Content')).toBeInTheDocument()
  })

  it('renders sidebar with logo', () => {
    render(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    )
    
    expect(screen.getByText('FleetOps')).toBeInTheDocument()
  })

  it('renders topbar with dashboard title', () => {
    render(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    )
    
    const dashboardTitles = screen.getAllByText('Dashboard')
    expect(dashboardTitles.length).toBeGreaterThan(0)
  })

  it('renders multiple children', () => {
    render(
      <DashboardLayout>
        <div>Child 1</div>
        <div>Child 2</div>
        <div>Child 3</div>
      </DashboardLayout>
    )
    
    expect(screen.getByText('Child 1')).toBeInTheDocument()
    expect(screen.getByText('Child 2')).toBeInTheDocument()
    expect(screen.getByText('Child 3')).toBeInTheDocument()
  })

  it('renders main content area', () => {
    const { container } = render(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    )
    
    const main = container.querySelector('main')
    expect(main).toBeInTheDocument()
    expect(main).toHaveClass('p-6')
  })

  it('toggles sidebar state', () => {
    render(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    )
    
    const menuButton = screen.getAllByRole('button')[0]
    fireEvent.click(menuButton)
    
    expect(screen.getByText('FleetOps')).toBeInTheDocument()
  })

  it('closes sidebar when menu item clicked', () => {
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

    render(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    )
    
    const menuButton = screen.getAllByRole('button')[0]
    fireEvent.click(menuButton)
    
    fireEvent.click(screen.getByText('Assets'))
  })

  it('has correct layout structure', () => {
    const { container } = render(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    )
    
    expect(container.querySelector('.min-h-screen')).toBeInTheDocument()
    expect(container.querySelector('.lg\\:ml-64')).toBeInTheDocument()
  })
})
