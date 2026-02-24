import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { assetsAPI, reservationsAPI, usersAPI } from '../services/api';
import { Car, Calendar, TrendingUp, Users, Plus, User, BarChart3 } from 'lucide-react';
import type { Reservation } from '../types';

interface RecentReservation {
  id: string;
  asset: string;
  user: string;
  status: string;
  date: string;
}

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState([
    {
      title: 'Total Assets',
      value: '0',
      icon: Car,
      change: '+0 this month',
      changeType: 'positive' as const,
    },
    {
      title: 'Active Reservations',
      value: '0',
      icon: Calendar,
      change: '+0 this week',
      changeType: 'positive' as const,
    },
    {
      title: 'Utilization Rate',
      value: '0%',
      icon: TrendingUp,
      change: '+0% this month',
      changeType: 'positive' as const,
    },
    {
      title: 'Total Users',
      value: '0',
      icon: Users,
      change: '+0 this month',
      changeType: 'positive' as const,
    },
  ]);
  const [recentReservations, setRecentReservations] = useState<RecentReservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [assetsRes, reservationsRes, usersRes] = await Promise.all([
          assetsAPI.getAll(),
          reservationsAPI.getAll(),
          usersAPI.getAll()
        ]);

        const assets = assetsRes.data;
        const reservations = reservationsRes.data;
        const users = usersRes.data;

        const activeReservations = reservations.filter((r: Reservation) => r.status.name === 'ACTIVE' || r.status.name === 'APPROVED').length;
        const totalUsers = users.length;

        setStats([
          {
            title: 'Total Assets',
            value: assets.length.toString(),
            icon: Car,
            change: '+2 this month',
            changeType: 'positive' as const,
          },
          {
            title: 'Active Reservations',
            value: activeReservations.toString(),
            icon: Calendar,
            change: '+5 this week',
            changeType: 'positive' as const,
          },
          {
            title: 'Utilization Rate',
            value: assets.length > 0 ? Math.round((activeReservations / assets.length) * 100) + '%' : '0%',
            icon: TrendingUp,
            change: '+3% this month',
            changeType: 'positive' as const,
          },
          {
            title: 'Total Users',
            value: totalUsers.toString(),
            icon: Users,
            change: '+2 this month',
            changeType: 'positive' as const,
          },
        ]);

        setRecentReservations(reservations.slice(0, 5).map((r: Reservation) => ({
          id: r.id.toString(),
          asset: r.asset.name,
          user: `${r.user.firstName} ${r.user.lastName}`,
          status: r.status.name,
          date: new Date(r.startTime).toLocaleDateString(),
        })));
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch dashboard data';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'text-green-600 bg-green-100';
      case 'Pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'Rejected':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-textPrimary">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600 mt-2">
          Here's what's happening with your fleet today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-4">
                <stat.icon className="h-8 w-8 text-primary mb-2" />
              </div>
              <span className={`text-sm font-medium ${
                stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
              }`}>
                {stat.change}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-textPrimary mb-1">
              {stat.title}
            </h3>
            <p className="text-3xl font-bold text-primary">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Reservations */}
      <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-textPrimary mb-6">
          Recent Reservations
        </h2>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-borderSoft">
                <th className="text-left pb-3 font-medium text-textPrimary">Asset</th>
                <th className="text-left pb-3 font-medium text-textPrimary">User</th>
                <th className="text-left pb-3 font-medium text-textPrimary">Date</th>
                <th className="text-left pb-3 font-medium text-textPrimary">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentReservations.map((reservation) => (
                <tr
                  key={reservation.id}
                  className="border-b border-borderSoft hover:bg-primarySoft transition-colors duration-200"
                >
                  <td className="py-3">{reservation.asset}</td>
                  <td className="py-3">{reservation.user}</td>
                  <td className="py-3">{reservation.date}</td>
                  <td className="py-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        reservation.status
                      )}`}
                    >
                      {reservation.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 text-center">
          <button className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-4 py-2 rounded-xl font-medium">
            View All Reservations
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      {(user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
        <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-textPrimary mb-6">
            Quick Actions
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-4 py-3 rounded-xl font-medium text-left">
              <Plus className="h-6 w-6 mb-2" />
              <div>Add New Asset</div>
            </button>
            
            <button className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-4 py-3 rounded-xl font-medium text-left">
              <User className="h-6 w-6 mb-2" />
              <div>Manage Users</div>
            </button>
            
            <button className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-4 py-3 rounded-xl font-medium text-left">
              <BarChart3 className="h-6 w-6 mb-2" />
              <div>View Reports</div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
