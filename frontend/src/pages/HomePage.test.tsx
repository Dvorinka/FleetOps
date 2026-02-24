import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import HomePage from './HomePage'
import * as AuthContext from '../contexts/AuthContext'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: vi.fn(),
  }
})

const mockUseAuth = vi.mocked(AuthContext.useAuth)
const mockNavigate = vi.mocked(useNavigate)

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockNavigate.mockReturnValue(vi.fn())
  })

  it('shows loading state when isLoading is true', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: true,
      hasUsers: undefined,
      checkHasUsers: vi.fn(),
    })

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )

    expect(screen.getByText('Welcome to Our App')).toBeInTheDocument()
  })

  it('shows creating account message when hasUsers is false', () => {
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

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )

    expect(screen.getByText('Creating your first account...')).toBeInTheDocument()
  })

  it('shows redirecting message when hasUsers is true', () => {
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

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )

    expect(screen.getByText('Redirecting to login...')).toBeInTheDocument()
  })

  it('navigates to signup when hasUsers is false', async () => {
    const navigate = vi.fn()
    mockNavigate.mockReturnValue(navigate)
    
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

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('/signup')
    })
  })

  it('navigates to login when hasUsers is true', async () => {
    const navigate = vi.fn()
    mockNavigate.mockReturnValue(navigate)
    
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

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('/login')
    })
  })
})
