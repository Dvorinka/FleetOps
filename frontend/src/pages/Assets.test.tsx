import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Assets from './Assets'
import * as AuthContext from '../contexts/AuthContext'
import * as api from '../services/api'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../services/api', () => ({
  assetsAPI: {
    getAll: vi.fn(),
  },
}))

const mockUseAuth = vi.mocked(AuthContext.useAuth)
const mockAssetsAPI = vi.mocked(api.assetsAPI)

const mockAssets = [
  {
    id: 1,
    name: 'Toyota Camry',
    type: 'Sedan',
    licensePlate: 'ABC-123',
    status: { id: 1, name: 'AVAILABLE' },
    description: 'Company sedan',
  },
  {
    id: 2,
    name: 'Ford Transit',
    type: 'Van',
    licensePlate: 'XYZ-789',
    status: { id: 2, name: 'IN_USE' },
    description: 'Delivery van',
  },
  {
    id: 3,
    name: 'Honda CR-V',
    type: 'SUV',
    licensePlate: 'DEF-456',
    status: { id: 3, name: 'MAINTENANCE' },
    description: 'Company SUV',
  },
]

describe('Assets', () => {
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
    mockAssetsAPI.getAll.mockImplementation(() => new Promise(() => {}))
    render(<Assets />)
    
    expect(screen.getByText('Loading assets...')).toBeInTheDocument()
  })

  it('renders assets table after loading', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByText('Assets Management')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    expect(screen.getByText('Ford Transit')).toBeInTheDocument()
    expect(screen.getByText('Honda CR-V')).toBeInTheDocument()
  })

  it('renders error state when fetch fails', async () => {
    mockAssetsAPI.getAll.mockRejectedValue(new Error('Network error'))
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByText('Error: Network error')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Retry')).toBeInTheDocument()
  })

  it('renders header with title and description', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByText('Assets Management')).toBeInTheDocument()
      expect(screen.getByText('Manage your fleet assets and track their status')).toBeInTheDocument()
    })
  })

  it('renders add new asset button', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByText('Add New Asset')).toBeInTheDocument()
    })
  })

  it('renders logout button', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByText('Logout')).toBeInTheDocument()
    })
  })

  it('renders search filter', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Search by name, license plate, or type...')).toBeInTheDocument()
    })
  })

  it('filters assets by search term', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    const user = userEvent.setup()
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    })
    
    const searchInput = screen.getByPlaceholderText('Search by name, license plate, or type...')
    await user.type(searchInput, 'Toyota')
    
    expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    expect(screen.queryByText('Ford Transit')).not.toBeInTheDocument()
  })

  it('filters assets by type', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    const user = userEvent.setup()
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    })
    
    const typeSelect = screen.getByLabelText('Type')
    await user.selectOptions(typeSelect, 'Sedan')
    
    expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    expect(screen.queryByText('Ford Transit')).not.toBeInTheDocument()
  })

  it('filters assets by status', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    const user = userEvent.setup()
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    })
    
    const statusSelect = screen.getByLabelText('Status')
    await user.selectOptions(statusSelect, 'AVAILABLE')
    
    expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    expect(screen.queryByText('Ford Transit')).not.toBeInTheDocument()
  })

  it('displays asset count', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByText('All Assets (3)')).toBeInTheDocument()
    })
  })

  it('renders edit and delete buttons for each asset', async () => {
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
    })
    
    const editButtons = screen.getAllByText('Edit')
    const deleteButtons = screen.getAllByText('Delete')
    
    expect(editButtons).toHaveLength(3)
    expect(deleteButtons).toHaveLength(3)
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
    
    mockAssetsAPI.getAll.mockResolvedValue({ data: mockAssets })
    const user = userEvent.setup()
    render(<Assets />)
    
    await waitFor(() => {
      expect(screen.getByText('Logout')).toBeInTheDocument()
    })
    
    await user.click(screen.getByText('Logout'))
    
    expect(mockLogout).toHaveBeenCalled()
  })
})
