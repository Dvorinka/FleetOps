import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import { AuthProvider, useAuth } from './AuthContext'
import type { ReactNode } from 'react'

vi.mock('../services/api', () => ({
  authAPI: {
    login: vi.fn(),
    register: vi.fn(),
    checkUsers: vi.fn(),
    getCurrentUser: vi.fn(),
  },
}))

import { authAPI } from '../services/api'

const mockAuthAPI = vi.mocked(authAPI)

const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      store = {}
    }),
  }
})()

Object.defineProperty(window, 'localStorage', { value: localStorageMock })

interface TestComponentProps {
  onAuthChange?: (auth: ReturnType<typeof useAuth>) => void
}

const TestComponent = ({ onAuthChange }: TestComponentProps) => {
  const auth = useAuth()
  
  if (onAuthChange) {
    onAuthChange(auth)
  }
  
  return (
    <div>
      <div data-testid="loading">{auth.isLoading.toString()}</div>
      <div data-testid="user">{auth.user ? JSON.stringify(auth.user) : 'null'}</div>
      <div data-testid="token">{auth.token || 'null'}</div>
      <div data-testid="hasUsers">{auth.hasUsers?.toString() ?? 'undefined'}</div>
      <button 
        data-testid="login-btn" 
        onClick={() => auth.login('test@example.com', 'password')}
      >
        Login
      </button>
      <button 
        data-testid="logout-btn" 
        onClick={() => auth.logout()}
      >
        Logout
      </button>
      <button 
        data-testid="register-btn" 
        onClick={() => auth.register('Test User', 'test@example.com', 'password')}
      >
        Register
      </button>
    </div>
  )
}

const renderWithProvider = (onAuthChange?: (auth: ReturnType<typeof useAuth>) => void) => {
  return render(
    <AuthProvider>
      <TestComponent onAuthChange={onAuthChange} />
    </AuthProvider>
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorageMock.clear()
    mockAuthAPI.checkUsers.mockResolvedValue({ data: { hasUsers: true } })
    mockAuthAPI.getCurrentUser.mockResolvedValue({ data: { id: '1', name: 'Test', email: 'test@example.com', role: 'EMPLOYEE' } })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('useAuth hook', () => {
    it('throws error when used outside provider', () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      expect(() => {
        render(<TestComponent />)
      }).toThrow('useAuth must be used within an AuthProvider')
      
      consoleError.mockRestore()
    })
  })

  describe('initialization', () => {
    it('starts with loading state', async () => {
      let loadingStates: boolean[] = []
      
      renderWithProvider((auth) => {
        loadingStates.push(auth.isLoading)
      })
      
      await waitFor(() => {
        expect(screen.getByTestId('loading').textContent).toBe('false')
      })
      
      expect(loadingStates).toContain(true)
    })

    it('sets hasUsers from API on mount', async () => {
      mockAuthAPI.checkUsers.mockResolvedValue({ data: { hasUsers: false } })
      
      renderWithProvider()
      
      await waitFor(() => {
        expect(screen.getByTestId('hasUsers').textContent).toBe('false')
      })
    })

    it('restores auth from localStorage on mount', async () => {
      const storedUser = { id: '1', name: 'Stored User', email: 'stored@example.com', role: 'ADMIN' as const }
      localStorageMock.setItem('token', 'stored-token')
      localStorageMock.setItem('user', JSON.stringify(storedUser))
      
      mockAuthAPI.getCurrentUser.mockResolvedValue({ data: storedUser })
      
      renderWithProvider()
      
      await waitFor(() => {
        expect(screen.getByTestId('token').textContent).toBe('stored-token')
      })
    })

    it('clears auth if token verification fails', async () => {
      localStorageMock.setItem('token', 'invalid-token')
      localStorageMock.setItem('user', JSON.stringify({ id: '1', name: 'User', email: 'user@example.com', role: 'EMPLOYEE' }))
      
      mockAuthAPI.getCurrentUser.mockRejectedValue(new Error('Invalid token'))
      
      renderWithProvider()
      
      await waitFor(() => {
        expect(screen.getByTestId('token').textContent).toBe('null')
      })
      
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token')
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('user')
    })
  })

  describe('login', () => {
    it('successfully logs in user', async () => {
      const mockUser = { id: '1', name: 'Test User', email: 'test@example.com', role: 'EMPLOYEE' as const }
      mockAuthAPI.login.mockResolvedValue({ data: { token: 'test-token', user: mockUser } })
      
      renderWithProvider()
      
      await waitFor(() => {
        expect(screen.getByTestId('loading').textContent).toBe('false')
      })
      
      await act(async () => {
        screen.getByTestId('login-btn').click()
      })
      
      await waitFor(() => {
        expect(screen.getByTestId('token').textContent).toBe('test-token')
        expect(screen.getByTestId('user').textContent).toBe(JSON.stringify(mockUser))
      })
      
      expect(localStorageMock.setItem).toHaveBeenCalledWith('token', 'test-token')
    })

    it('throws error on failed login', async () => {
      const error = new Error('Invalid credentials')
      mockAuthAPI.login.mockRejectedValue(error)
      
      let caughtError: Error | null = null
      
      const TestComponentWithError = () => {
        const auth = useAuth()
        return (
          <button 
            data-testid="login-btn" 
            onClick={async () => {
              try {
                await auth.login('test@example.com', 'wrong')
              } catch (e) {
                caughtError = e as Error
              }
            }}
          >
            Login
          </button>
        )
      }
      
      render(
        <AuthProvider>
          <TestComponentWithError />
        </AuthProvider>
      )
      
      await waitFor(() => {
        expect(screen.getByTestId('login-btn')).toBeInTheDocument()
      })
      
      await act(async () => {
        screen.getByTestId('login-btn').click()
      })
      
      await waitFor(() => {
        expect(caughtError).toBeInstanceOf(Error)
        expect(caughtError?.message).toBe('Invalid credentials')
      })
    })
  })

  describe('logout', () => {
    it('clears auth state and localStorage', async () => {
      const mockUser = { id: '1', name: 'Test User', email: 'test@example.com', role: 'EMPLOYEE' as const }
      mockAuthAPI.login.mockResolvedValue({ data: { token: 'test-token', user: mockUser } })
      
      renderWithProvider()
      
      await waitFor(() => {
        expect(screen.getByTestId('loading').textContent).toBe('false'
      )})
      
      await act(async () => {
        screen.getByTestId('login-btn').click()
      })
      
      await waitFor(() => {
        expect(screen.getByTestId('token').textContent).toBe('test-token')
      })
      
      await act(async () => {
        screen.getByTestId('logout-btn').click()
      })
      
      await waitFor(() => {
        expect(screen.getByTestId('token').textContent).toBe('null')
        expect(screen.getByTestId('user').textContent).toBe('null')
      })
      
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token')
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('user')
    })
  })

  describe('register', () => {
    it('successfully registers user', async () => {
      const mockUser = { id: '2', name: 'New User', email: 'new@example.com', role: 'EMPLOYEE' as const }
      mockAuthAPI.register.mockResolvedValue({ data: { token: 'new-token', user: mockUser } })
      
      renderWithProvider()
      
      await waitFor(() => {
        expect(screen.getByTestId('loading').textContent).toBe('false')
      })
      
      await act(async () => {
        screen.getByTestId('register-btn').click()
      })
      
      await waitFor(() => {
        expect(screen.getByTestId('token').textContent).toBe('new-token')
        expect(screen.getByTestId('user').textContent).toBe(JSON.stringify(mockUser))
        expect(screen.getByTestId('hasUsers').textContent).toBe('true')
      })
    })
  })

  describe('hasUsers', () => {
    it('handles 404 as no users', async () => {
      const error = { response: { status: 404 } }
      mockAuthAPI.checkUsers.mockRejectedValue(error)
      
      renderWithProvider()
      
      await waitFor(() => {
        expect(screen.getByTestId('hasUsers').textContent).toBe('false')
      })
    })

    it('handles other errors as having users', async () => {
      const error = { response: { status: 500 } }
      mockAuthAPI.checkUsers.mockRejectedValue(error)
      
      renderWithProvider()
      
      await waitFor(() => {
        expect(screen.getByTestId('hasUsers').textContent).toBe('true')
      })
    })
  })
})
