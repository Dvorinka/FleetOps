import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Reports from './Reports'
import * as api from '../services/api'

vi.mock('../services/api', () => ({
  reportsAPI: {
    getStats: vi.fn(),
  },
}))

const mockReportsAPI = vi.mocked(api.reportsAPI)

const mockReportData = {
  totalAssets: 10,
  activeReservations: 5,
  utilizationRate: 75,
  totalUsers: 8,
  monthlyReservations: [
    { month: 'Jan', count: 12 },
    { month: 'Feb', count: 15 },
    { month: 'Mar', count: 18 },
  ],
  assetUtilization: [
    { assetName: 'Toyota Camry', utilization: 85 },
    { assetName: 'Ford Transit', utilization: 65 },
    { assetName: 'Honda CR-V', utilization: 45 },
  ],
  userActivity: [
    { userName: 'John Doe', reservations: 10 },
    { userName: 'Jane Smith', reservations: 8 },
  ],
  maintenanceSchedule: [
    { assetName: 'Toyota Camry', dueDate: '2024-02-01', priority: 'HIGH' },
    { assetName: 'Ford Transit', dueDate: '2024-02-15', priority: 'MEDIUM' },
    { assetName: 'Honda CR-V', dueDate: '2024-03-01', priority: 'LOW' },
  ],
}

describe('Reports', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders loading state initially', () => {
    mockReportsAPI.getStats.mockImplementation(() => new Promise(() => {}))
    render(<Reports />)
    
    expect(screen.getByText('Loading reports...')).toBeInTheDocument()
  })

  it('renders reports page after loading', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('Reports & Analytics')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Comprehensive fleet insights and performance metrics')).toBeInTheDocument()
  })

  it('renders error state when fetch fails', async () => {
    mockReportsAPI.getStats.mockRejectedValue(new Error('Network error'))
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('Error: Network error')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Retry')).toBeInTheDocument()
  })

  it('renders KPI cards', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('Total Assets')).toBeInTheDocument()
      expect(screen.getByText('Active Reservations')).toBeInTheDocument()
      expect(screen.getByText('Utilization Rate')).toBeInTheDocument()
      expect(screen.getByText('Total Users')).toBeInTheDocument()
    })
  })

  it('displays correct KPI values', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('10')).toBeInTheDocument()
      expect(screen.getByText('5')).toBeInTheDocument()
      expect(screen.getByText('75%')).toBeInTheDocument()
      expect(screen.getByText('8')).toBeInTheDocument()
    })
  })

  it('renders period selector', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('Last 7 Days')).toBeInTheDocument()
      expect(screen.getByText('Last 30 Days')).toBeInTheDocument()
      expect(screen.getByText('Last 90 Days')).toBeInTheDocument()
      expect(screen.getByText('Last Year')).toBeInTheDocument()
    })
  })

  it('renders export button', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('Export Report')).toBeInTheDocument()
    })
  })

  it('fetches new data when period changes', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    const user = userEvent.setup()
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('Reports & Analytics')).toBeInTheDocument()
    })
    
    const periodSelect = screen.getByRole('combobox')
    await user.selectOptions(periodSelect, '7days')
    
    expect(mockReportsAPI.getStats).toHaveBeenCalledWith('7days')
  })

  it('renders monthly reservations chart', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('Monthly Reservations')).toBeInTheDocument()
    })
  })

  it('renders asset utilization section', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('Asset Utilization')).toBeInTheDocument()
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument()
      expect(screen.getByText('Ford Transit')).toBeInTheDocument()
      expect(screen.getByText('Honda CR-V')).toBeInTheDocument()
    })
  })

  it('renders user activity table', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('Top Users by Activity')).toBeInTheDocument()
      expect(screen.getByText('User')).toBeInTheDocument()
      expect(screen.getByText('Reservations')).toBeInTheDocument()
    })
  })

  it('renders maintenance schedule', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('Upcoming Maintenance')).toBeInTheDocument()
    })
  })

  it('renders key insights section', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('Key Insights')).toBeInTheDocument()
      expect(screen.getByText('Growing Demand')).toBeInTheDocument()
      expect(screen.getByText('Maintenance Alert')).toBeInTheDocument()
      expect(screen.getByText('Cost Optimization')).toBeInTheDocument()
    })
  })

  it('renders priority badges for maintenance items', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('HIGH')).toBeInTheDocument()
      expect(screen.getByText('MEDIUM')).toBeInTheDocument()
      expect(screen.getByText('LOW')).toBeInTheDocument()
    })
  })

  it('renders user activity data in table', async () => {
    mockReportsAPI.getStats.mockResolvedValue({ data: mockReportData })
    render(<Reports />)
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })
    
    const reservationCounts = screen.getAllByText('10')
    expect(reservationCounts.length).toBeGreaterThan(0)
  })
})
