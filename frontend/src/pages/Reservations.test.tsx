import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Reservations from './Reservations'
import * as AuthContext from '../contexts/AuthContext'
import * as api from '../services/api'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../services/api', () => ({
  reservationsAPI: {
    getAll: vi.fn(),
    approve: vi.fn(),
    reject: vi.fn(),
    cancel: vi.fn(),
  },
}))

const mockUseAuth = vi.mocked(AuthContext.useAuth)
const mockReservationsAPI = vi.mocked(api.reservationsAPI)

const mockReservations = [
  {
    id: 1,
    asset: { id: 1, name: 'Toyota Camry', licensePlate: 'ABC-123' },
    user: { id: 1, firstName: 'John', lastName: 'Doe' },
    status: { id: 1, name: 'PENDING' },
    startTime: '2024-01-15T10:00:00Z',
    endTime: '2024-01-15T18:00:00Z',
    purpose: 'Client meeting',
  },
  {
    id: 2,
    asset: { id: 2, name: 'Ford Transit', licensePlate: 'XYZ-789' },
    user: { id: 2, firstName: 'Jane', lastName: 'Smith' },
    status: { id: 2, name: 'APPROVED' },
    startTime: '2024-01-16T09:00:00Z',
    endTime: '2024-01-16T17:00:00Z',
    purpose: 'Delivery',
  },
  {
    id: 3,
    asset: { id: 3, name: 'Honda CR-V', licensePlate: 'DEF-456' },
    user: { id: 3, firstName: 'Bob', lastName: 'Johnson' },
    status: { id: 3, name: 'REJECTED' },
    startTime: '2024-01-17T08:00:00Z',
    endTime: '2024-01-17T16:00:00Z',
    purpose: 'Personal errand',
  },
]

describe('Reservations', () => {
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

  it('renders loading state initially', () => {
    mockReservationsAPI.getAll.mockImplementation(() => new Promise(() => {}))
    render(<Reservations />)
    
    expect(screen.getByText('Loading reservations...')).toBeInTheDocument()
  })

  it('renders reservations table after loading', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Reservations Management')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    expect(screen.getByText('Ford Transit')).toBeInTheDocument()
    expect(screen.getByText('Honda CR-V')).toBeInTheDocument()
  })

  it('renders error state when fetch fails', async () => {
    mockReservationsAPI.getAll.mockRejectedValue(new Error('Network error'))
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Error: Network error')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Retry')).toBeInTheDocument()
  })

  it('renders header with title and description', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Reservations Management')).toBeInTheDocument()
      expect(screen.getByText('Manage and approve fleet reservations')).toBeInTheDocument()
    })
  })

  it('renders create reservation button', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Create Reservation')).toBeInTheDocument()
    })
  })

  it('renders logout button', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Logout')).toBeInTheDocument()
    })
  })

  it('renders search filter', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Search by asset, user, or purpose...')).toBeInTheDocument()
    })
  })

  it('filters reservations by search term', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    const user = userEvent.setup()
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    })
    
    const searchInput = screen.getByPlaceholderText('Search by asset, user, or purpose...')
    await user.type(searchInput, 'Toyota')
    
    expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    expect(screen.queryByText('Ford Transit')).not.toBeInTheDocument()
  })

  it('filters reservations by status', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    const user = userEvent.setup()
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    })
    
    const statusSelect = screen.getByLabelText('Status')
    await user.selectOptions(statusSelect, 'PENDING')
    
    expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    expect(screen.queryByText('Ford Transit')).not.toBeInTheDocument()
  })

  it('displays reservation count', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('All Reservations (3)')).toBeInTheDocument()
    })
  })

  it('renders approve and reject buttons for pending reservations', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Approve')).toBeInTheDocument()
    expect(screen.getByText('Reject')).toBeInTheDocument()
  })

  it('renders cancel button for approved reservations', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Ford Transit')).toBeInTheDocument()
    })
    
    const cancelButtons = screen.getAllByText('Cancel')
    expect(cancelButtons.length).toBeGreaterThan(0)
  })

  it('calls approve when approve button is clicked', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockReservationsAPI.approve.mockResolvedValue({ data: {} })
    const user = userEvent.setup()
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Approve')).toBeInTheDocument()
    })
    
    await user.click(screen.getByText('Approve'))
    
    expect(mockReservationsAPI.approve).toHaveBeenCalledWith('1')
  })

  it('calls reject when reject button is clicked', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockReservationsAPI.reject.mockResolvedValue({ data: {} })
    const user = userEvent.setup()
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Reject')).toBeInTheDocument()
    })
    
    await user.click(screen.getByText('Reject'))
    
    expect(mockReservationsAPI.reject).toHaveBeenCalledWith('1')
  })

  it('calls cancel when cancel button is clicked', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    mockReservationsAPI.cancel.mockResolvedValue({ data: {} })
    const user = userEvent.setup()
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Ford Transit')).toBeInTheDocument()
    })
    
    const cancelButton = screen.getAllByText('Cancel').find(btn => btn.closest('button'))
    if (cancelButton) {
      await user.click(cancelButton)
      expect(mockReservationsAPI.cancel).toHaveBeenCalled()
    }
  })

  it('renders clear filters button', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Clear Filters')).toBeInTheDocument()
    })
  })

  it('clears filters when clear button is clicked', async () => {
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    const user = userEvent.setup()
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Search by asset, user, or purpose...')).toBeInTheDocument()
    })
    
    const searchInput = screen.getByPlaceholderText('Search by asset, user, or purpose...')
    await user.type(searchInput, 'test')
    
    await user.click(screen.getByText('Clear Filters'))
    
    expect(searchInput).toHaveValue('')
  })

  it('calls logout when logout button is clicked', async () => {
    const mockLogout = vi.fn()
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: mockLogout,
      isLoading: false,
      hasUsers: true,
      checkHasUsers: vi.fn(),
    })
    
    mockReservationsAPI.getAll.mockResolvedValue({ data: mockReservations })
    const user = userEvent.setup()
    render(<Reservations />)
    
    await waitFor(() => {
      expect(screen.getByText('Logout')).toBeInTheDocument()
    })
    
    await user.click(screen.getByText('Logout'))
    
    expect(mockLogout).toHaveBeenCalled()
  })
})
