import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import UsersManagement from './UsersManagement'
import * as AuthContext from '../contexts/AuthContext'
import * as api from '../services/api'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../services/api', () => ({
  usersAPI: {
    getAll: vi.fn(),
  },
}))

const mockUseAuth = vi.mocked(AuthContext.useAuth)
const mockUsersAPI = vi.mocked(api.usersAPI)

const mockUsers = [
  {
    id: 1,
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    role: { id: 1, name: 'ADMIN' },
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    lastLogin: '2024-01-15T10:00:00Z',
  },
  {
    id: 2,
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com',
    role: { id: 2, name: 'EMPLOYEE' },
    status: 'ACTIVE',
    createdAt: '2024-01-02T00:00:00Z',
    lastLogin: '2024-01-14T09:00:00Z',
  },
  {
    id: 3,
    firstName: 'Bob',
    lastName: 'Johnson',
    email: 'bob@example.com',
    role: { id: 3, name: 'MANAGER' },
    status: 'INACTIVE',
    createdAt: '2024-01-03T00:00:00Z',
    lastLogin: null,
  },
]

describe('UsersManagement', () => {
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
    mockUsersAPI.getAll.mockImplementation(() => new Promise(() => {}))
    render(<UsersManagement />)
    
    expect(screen.getByText('Loading users...')).toBeInTheDocument()
  })

  it('renders users table after loading', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('Users Management')).toBeInTheDocument()
    })
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    expect(screen.getByText('Bob Johnson')).toBeInTheDocument()
  })

  it('renders error state when fetch fails', async () => {
    mockUsersAPI.getAll.mockRejectedValue(new Error('Network error'))
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('Error: Network error')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Retry')).toBeInTheDocument()
  })

  it('renders header with title and description', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('Users Management')).toBeInTheDocument()
      expect(screen.getByText('Manage user accounts and permissions')).toBeInTheDocument()
    })
  })

  it('renders add new user button', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('Add New User')).toBeInTheDocument()
    })
  })

  it('renders search filter', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Search by name or email...')).toBeInTheDocument()
    })
  })

  it('filters users by search term', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    const user = userEvent.setup()
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })
    
    const searchInput = screen.getByPlaceholderText('Search by name or email...')
    await user.type(searchInput, 'John')
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.queryByText('Jane Smith')).not.toBeInTheDocument()
  })

  it('filters users by role', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    const user = userEvent.setup()
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })
    
    const roleSelect = screen.getByLabelText('Role')
    await user.selectOptions(roleSelect, 'ADMIN')
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.queryByText('Jane Smith')).not.toBeInTheDocument()
  })

  it('renders user role badges', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('ADMIN')).toBeInTheDocument()
      expect(screen.getByText('EMPLOYEE')).toBeInTheDocument()
      expect(screen.getByText('MANAGER')).toBeInTheDocument()
    })
  })

  it('renders user status badges', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getAllByText('ACTIVE').length).toBeGreaterThan(0)
      expect(screen.getByText('INACTIVE')).toBeInTheDocument()
    })
  })

  it('renders edit buttons for each user', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })
    
    const editButtons = screen.getAllByText('Edit')
    expect(editButtons).toHaveLength(3)
  })

  it('renders activate/deactivate buttons for each user', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })
    
    const deactivateButtons = screen.getAllByText('Deactivate')
    const activateButtons = screen.getAllByText('Activate')
    
    expect(deactivateButtons.length + activateButtons.length).toBe(3)
  })

  it('opens add user modal when add button is clicked', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    const user = userEvent.setup()
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('Add New User')).toBeInTheDocument()
    })
    
    await user.click(screen.getByText('Add New User'))
    
    expect(screen.getByText('Add New User')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Role')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
  })

  it('closes modal when cancel is clicked', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    const user = userEvent.setup()
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('Add New User')).toBeInTheDocument()
    })
    
    await user.click(screen.getByText('Add New User'))
    
    expect(screen.getByText('Add New User')).toBeInTheDocument()
    
    await user.click(screen.getByText('Cancel'))
    
    await waitFor(() => {
      expect(screen.queryByLabelText('Name')).not.toBeInTheDocument()
    })
  })

  it('opens edit user modal when edit button is clicked', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    const user = userEvent.setup()
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })
    
    const editButtons = screen.getAllByText('Edit')
    await user.click(editButtons[0])
    
    expect(screen.getByText('Edit User')).toBeInTheDocument()
  })

  it('toggles user status when activate/deactivate is clicked', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    const user = userEvent.setup()
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })
    
    const deactivateButtons = screen.getAllByText('Deactivate')
    await user.click(deactivateButtons[0])
    
    const activateButtons = await screen.findAllByText('Activate')
    expect(activateButtons.length).toBeGreaterThan(0)
  })

  it('shows delete button for admin users', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })
    
    const deleteButtons = screen.getAllByText('Delete')
    expect(deleteButtons.length).toBeGreaterThan(0)
  })

  it('deletes user when delete is confirmed', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    const user = userEvent.setup()
    
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })
    
    const deleteButtons = screen.getAllByText('Delete')
    await user.click(deleteButtons[0])
    
    expect(screen.queryByText('John Doe')).not.toBeInTheDocument()
  })

  it('does not delete user when delete is cancelled', async () => {
    mockUsersAPI.getAll.mockResolvedValue({ data: mockUsers })
    
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    
    render(<UsersManagement />)
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })
    
    const deleteButtons = screen.getAllByText('Delete')
    await userEvent.click(deleteButtons[0])
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })
})
