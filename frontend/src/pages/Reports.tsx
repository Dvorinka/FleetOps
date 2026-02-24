import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../services/api';
import { Car, Calendar, TrendingUp, Users, AlertTriangle, DollarSign } from 'lucide-react';

interface ReportData {
  totalAssets: number;
  activeReservations: number;
  utilizationRate: number;
  totalUsers: number;
  monthlyReservations: { month: string; count: number }[];
  assetUtilization: { assetName: string; utilization: number }[];
  userActivity: { userName: string; reservations: number }[];
  maintenanceSchedule: { assetName: string; dueDate: string; priority: string }[];
}

const Reports: React.FC = () => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('30days');

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const response = await reportsAPI.getStats(selectedPeriod);
        setReportData(response.data);
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch report data';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReportData();
  }, [selectedPeriod]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'LOW':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 80) return 'text-green-600';
    if (utilization >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const renderBarChart = (data: { label: string; value: number }[], maxHeight: number = 200) => {
    const maxValue = Math.max(...data.map(d => d.value));
    
    return (
      <div className="flex items-end space-x-2 h-48">
        {data.map((item, index) => (
          <div key={index} className="flex-1 flex flex-col items-center">
            <div className="w-full flex flex-col items-center">
              <span className="text-xs text-gray-600 mb-1">{item.value}</span>
              <div 
                className="w-full bg-primary rounded-t"
                style={{ 
                  height: `${(item.value / maxValue) * maxHeight}px`,
                  minHeight: '4px'
                }}
              />
            </div>
            <span className="text-xs text-gray-600 mt-2">{item.label}</span>
          </div>
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-xl text-textPrimary">Loading reports...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl text-red-600 mb-4">Error: {error}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-4 py-2 rounded-xl font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!reportData) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-textPrimary">Reports & Analytics</h1>
          <p className="text-gray-600 mt-2">Comprehensive fleet insights and performance metrics</p>
        </div>
        
        <div className="flex space-x-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
            <option value="1year">Last Year</option>
          </select>
          
          <button className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-4 py-2 rounded-xl font-medium">
            Export Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <Car className="h-8 w-8 text-primary" />
            <span className="text-sm font-medium text-green-600">+5%</span>
          </div>
          <h3 className="text-lg font-semibold text-textPrimary mb-1">Total Assets</h3>
          <p className="text-3xl font-bold text-primary">{reportData.totalAssets}</p>
        </div>
        
        <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <Calendar className="h-8 w-8 text-primary" />
            <span className="text-sm font-medium text-green-600">+12%</span>
          </div>
          <h3 className="text-lg font-semibold text-textPrimary mb-1">Active Reservations</h3>
          <p className="text-3xl font-bold text-primary">{reportData.activeReservations}</p>
        </div>
        
        <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="h-8 w-8 text-primary" />
            <span className="text-sm font-medium text-yellow-600">-3%</span>
          </div>
          <h3 className="text-lg font-semibold text-textPrimary mb-1">Utilization Rate</h3>
          <p className="text-3xl font-bold text-primary">{reportData.utilizationRate}%</p>
        </div>
        
        <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <Users className="h-8 w-8 text-primary" />
            <span className="text-sm font-medium text-green-600">+8%</span>
          </div>
          <h3 className="text-lg font-semibold text-textPrimary mb-1">Total Users</h3>
          <p className="text-3xl font-bold text-primary">{reportData.totalUsers}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Reservations Chart */}
        <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-textPrimary mb-6">Monthly Reservations</h2>
          <div className="h-48">
            {renderBarChart(
              reportData.monthlyReservations.map(r => ({ label: r.month, value: r.count }))
            )}
          </div>
        </div>

        {/* Asset Utilization Chart */}
        <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-textPrimary mb-6">Asset Utilization</h2>
          <div className="space-y-3">
            {reportData.assetUtilization.map((asset, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm text-textPrimary font-medium">{asset.assetName}</span>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-500"
                      style={{ width: `${asset.utilization}%` }}
                    />
                  </div>
                  <span className={`text-sm font-medium ${getUtilizationColor(asset.utilization)}`}>
                    {asset.utilization}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Activity Table */}
        <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-textPrimary mb-6">Top Users by Activity</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-borderSoft">
                  <th className="text-left pb-3 font-medium text-textPrimary">User</th>
                  <th className="text-left pb-3 font-medium text-textPrimary">Reservations</th>
                  <th className="text-left pb-3 font-medium text-textPrimary">Activity</th>
                </tr>
              </thead>
              <tbody>
                {reportData.userActivity.map((user, index) => (
                  <tr key={index} className="border-t border-borderSoft">
                    <td className="py-3 text-textPrimary">{user.userName}</td>
                    <td className="py-3 text-textPrimary">{user.reservations}</td>
                    <td className="py-3">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${(user.reservations / 24) * 100}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Maintenance Schedule */}
        <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-textPrimary mb-6">Upcoming Maintenance</h2>
          <div className="space-y-3">
            {reportData.maintenanceSchedule.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-white rounded-xl border border-borderSoft">
                <div>
                  <div className="font-medium text-textPrimary">{item.assetName}</div>
                  <div className="text-sm text-gray-600">Due: {new Date(item.dueDate).toLocaleDateString()}</div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(item.priority)}`}>
                  {item.priority}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Insights */}
      <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-textPrimary mb-6">Key Insights</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white rounded-xl border border-borderSoft">
            <div className="flex items-center space-x-3 mb-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <span className="font-medium text-textPrimary">Growing Demand</span>
            </div>
            <p className="text-sm text-gray-600">
              Reservations increased by 23% compared to last month, indicating growing fleet utilization.
            </p>
          </div>
          
          <div className="p-4 bg-white rounded-xl border border-borderSoft">
            <div className="flex items-center space-x-3 mb-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <span className="font-medium text-textPrimary">Maintenance Alert</span>
            </div>
            <p className="text-sm text-gray-600">
              3 assets require maintenance within the next 30 days. Schedule service to avoid downtime.
            </p>
          </div>
          
          <div className="p-4 bg-white rounded-xl border border-borderSoft">
            <div className="flex items-center space-x-3 mb-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <span className="font-medium text-textPrimary">Cost Optimization</span>
            </div>
            <p className="text-sm text-gray-600">
              Consider optimizing routes for Ford Transit (45% utilization) to improve efficiency.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
