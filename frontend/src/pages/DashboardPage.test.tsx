import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import DashboardPage from './DashboardPage'
import * as AuthContext from '../contexts/AuthContext'
import * as api from '../services/api'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../services/api', () => ({
  assetsAPI: {
    getAll: vi.fn(),
  },
  reservationsAPI: {
    getAll: vi.fn(),
  },
  usersAPI: {
    getAll: vi.fn(),
  },
}))

const mockUseAuth = vi.mocked(AuthContext.useAuth)
const mockAssetsAPI = vi.mocked(api.assetsAPI)
const mockReservationsAPI = vi.mocked(api.reservationsAPI)
const mockUsersAPI = vi.mocked(api.usersAPI)

const mockAssets = [
  { id: 1, name: 'Toyota Camry', type: 'Sedan', licensePlate: 'ABC-123', status: { id: 1, name: 'AVAILABLE' } },
  { id: 2, name: 'Ford Transit', type: 'Van', licensePlate: 'XYZ-789', status: { id: 2, name: 'IN_USE' } },
]

const mockReservations = [
  {
    id: 1,
    asset: { id: 1, name: 'Toyota Camry', licensePlate: 'ABC-123' },
    user: { id: 1, firstName: 'John', lastName: 'Doe' },
    status: { id: 1, name: 'APPROVED' },
    startTime: '2024-01-15T10:00:00Z',
    endTime: '2024-01-15T18:00:00Z',
    purpose: 'Client meeting',
  },
  {
    id: 2,
    asset: { id: 2, name: 'Ford Transit', licensePlate: 'XYZ-789' },
    user: { id: 2, firstName: 'Jane', lastName: 'Smith' },
    status: { id: 2, name: 'ACTIVE' },
    startTime: '2024-01-16T09:00:00Z',
    endTime: '2024-01-16T17:00:00Z',
    purpose: 'Delivery',
  },
]

const mockUsers = [
  { id: 1, firstName: 'John', lastName: 'Doe', email: 'john@example.com', role: { id: 1, name: 'ADMIN' }, status: 'ACTIVE' },
  { id: 2, firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com', role: { id: 2, name: 'EMPLOYEE' }, status: 'ACTIVE' },
]

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth.mockReturnValue({
      user: { id: 1, name: 'John Doe', email: 'john@example.com', role: 'ADMIN' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })
  })

  it('renders loading state initially', () => {
    mockAssetsAPI.getAll.mockImplementation(() => new Promise(() => {}))
    mockReservationsAPI.getAll.mockImplementation(() => new Promise(() => {}))
    mockUsersAPI.getAll.mockImplementation(() => new Promise(() => {}))
    
    render(<DashboardPage />)
    
    expect(screen.getByText('Loading dashboard...')).toBeInTheDocument()
  })

  it('renders dashboard after loading', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText(/Welcome back/)).toBeInTheDocument()
    })
    
    expect(screen.getByText("Here's what's happening with your fleet today.")).toBeInTheDocument()
  })

  it('renders error state when fetch fails', async () => {
    mockAssetsAPI.getAll.mockRejectedValue(new Error('Network error'))
    mockReservationsAPI.getAll.mockResolvedValue({ data: [] })
    mockUsersAPI.getAll.mockResolvedValue({ data: [] })
    
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText('Error: Network error')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Retry')).toBeInTheDocument()
  })

  it('renders welcome message with user name', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText('Welcome back, John Doe!')).toBeInTheDocument()
    })
  })

  it('renders stats cards', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText('Total Assets')).toBeInTheDocument()
      expect(screen.getByText('Active Reservations')).toBeInTheDocument()
      expect(screen.getByText('Utilization Rate')).toBeInTheDocument()
      expect(screen.getByText('Total Users')).toBeInTheDocument()
    })
  })

  it('displays correct stats values', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument() // Total Assets
    })
    
    // Check for stats values (they appear multiple times due to different cards)
    const statCards = screen.getAllByText('2')
    expect(statCards.length).toBeGreaterThan(0)
  })

  it('renders recent reservations table', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText('Recent Reservations')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Asset')).toBeInTheDocument()
    expect(screen.getByText('User')).toBeInTheDocument()
    expect(screen.getByText('Date')).toBeInTheDocument()
    expect(screen.getByText('Status')).toBeInTheDocument()
  })

  it('renders view all reservations button', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText('View All Reservations')).toBeInTheDocument()
    })
  })

  it('renders quick actions for admin users', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText('Quick Actions')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Add New Asset')).toBeInTheDocument()
    expect(screen.getByText('Manage Users')).toBeInTheDocument()
    expect(screen.getByText('View Reports')).toBeInTheDocument()
  })

  it('does not render quick actions for employee users', async () => {
    mockUseAuth.mockReturnValue({
      user: { id: 1, name: 'Jane Doe', email: 'jane@example.com', role: 'EMPLOYEE' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })
    
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText(/Welcome back/)).toBeInTheDocument()
    })
    
    expect(screen.queryByText('Quick Actions')).not.toBeInTheDocument()
  })

  it('renders quick actions for manager users', async () => {
    mockUseAuth.mockReturnValue({
      user: { id: 1, name: 'Manager', email: 'manager@example.com', role: 'MANAGER' },
      token: 'test-token',
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })
    
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText('Quick Actions')).toBeInTheDocument()
    })
  })

  it('displays reservation data in table', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    })
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('Jane Smith')).toBeInTheDocument()
  })
})
