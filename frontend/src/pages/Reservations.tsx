import React, { useState, useEffect } from 'react';
import { reservationsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { Reservation } from '../types';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DAYS_PER_WEEK = 7;
const DAYS_PER_MONTH = 30;

interface Props {
  // No props
}

const Reservations: React.FC<Props> = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const { logout } = useAuth();

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const response = await reservationsAPI.getAll();
        setReservations(response.data);
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch reservations';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReservations();
  }, []);

  const filteredReservations = reservations.filter(reservation => {
    const matchesSearch = 
      reservation.asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (reservation.asset.licensePlate && reservation.asset.licensePlate.toLowerCase().includes(searchTerm.toLowerCase())) ||
      `${reservation.user.firstName} ${reservation.user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (reservation.purpose && reservation.purpose.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || reservation.status.name === statusFilter;
    
    let matchesDate = true;
    const today = new Date();
    const reservationDate = new Date(reservation.startTime);
    
    switch (dateFilter) {
      case 'today':
        matchesDate = reservationDate.toDateString() === today.toDateString();
        break;
      case 'week':
        const weekFromNow = new Date(today.getTime() + DAYS_PER_WEEK * MS_PER_DAY);
        matchesDate = reservationDate >= today && reservationDate <= weekFromNow;
        break;
      case 'month':
        const monthFromNow = new Date(today.getTime() + DAYS_PER_MONTH * MS_PER_DAY);
        matchesDate = reservationDate >= today && reservationDate <= monthFromNow;
        break;
      case 'past':
        matchesDate = reservationDate < today;
        break;
      default:
        matchesDate = true;
        break;
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const handleApprove = async (id: number) => {
    try {
      await reservationsAPI.approve(id.toString());
      setReservations(reservations.map(r => 
        r.id === id ? { ...r, status: { ...r.status, name: 'APPROVED' as const } } : r
      ));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to approve reservation';
      setError(message);
    }
  };

  const handleReject = async (id: number) => {
    try {
      await reservationsAPI.reject(id.toString());
      setReservations(reservations.map(r => 
        r.id === id ? { ...r, status: { ...r.status, name: 'REJECTED' as const } } : r
      ));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reject reservation';
      setError(message);
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await reservationsAPI.cancel(id.toString());
      setReservations(reservations.map(r => 
        r.id === id ? { ...r, status: { ...r.status, name: 'CANCELLED' as const } } : r
      ));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to cancel reservation';
      setError(message);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-xl text-textPrimary">Loading reservations...</div>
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-textPrimary">Reservations Management</h1>
          <p className="text-gray-600 mt-2">Manage and approve fleet reservations</p>
        </div>
        <div className="flex space-x-3">
          <button className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-4 py-2 rounded-xl font-medium">
            Create Reservation
          </button>
          <button
            onClick={logout}
            className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-4 py-2 rounded-xl font-medium"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">Search</label>
            <input
              type="text"
              placeholder="Search by asset, user, or purpose..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white"
            >
              <option value="all">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">Date Range</label>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="past">Past</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <button 
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setDateFilter('all');
              }}
              className="w-full px-4 py-2 border border-borderSoft rounded-xl hover:bg-primarySoft transition-colors duration-200"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Reservations Table */}
      <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-textPrimary">
            All Reservations ({filteredReservations.length})
          </h2>
          <div className="text-sm text-gray-600">
            Showing {filteredReservations.length} of {reservations.length} reservations
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full border border-borderSoft rounded-xl overflow-hidden">
            <thead className="bg-elementBg">
              <tr>
                <th className="p-3 text-left text-textPrimary">Asset</th>
                <th className="p-3 text-left text-textPrimary">User</th>
                <th className="p-3 text-left text-textPrimary">Start Time</th>
                <th className="p-3 text-left text-textPrimary">End Time</th>
                <th className="p-3 text-left text-textPrimary">Status</th>
                <th className="p-3 text-left text-textPrimary">Purpose</th>
                <th className="p-3 text-left text-textPrimary">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.map((reservation) => (
                <tr key={reservation.id} className="border-t border-borderSoft hover:bg-primarySoft">
                  <td className="p-3 text-textPrimary">
                    <div>
                      <div className="font-medium">{reservation.asset.name}</div>
                      <div className="text-sm text-gray-500">{reservation.asset.licensePlate}</div>
                    </div>
                  </td>
                  <td className="p-3 text-textPrimary">
                    {reservation.user.firstName} {reservation.user.lastName}
                  </td>
                  <td className="p-3 text-textPrimary">
                    {formatDate(reservation.startTime)}
                  </td>
                  <td className="p-3 text-textPrimary">
                    {formatDate(reservation.endTime)}
                  </td>
                  <td className="p-3">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      reservation.status.name === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                      reservation.status.name === 'APPROVED' ? 'bg-green-100 text-green-800' :
                      reservation.status.name === 'REJECTED' ? 'bg-red-100 text-red-800' :
                      reservation.status.name === 'ACTIVE' ? 'bg-blue-100 text-blue-800' :
                      reservation.status.name === 'COMPLETED' ? 'bg-gray-100 text-gray-800' :
                      reservation.status.name === 'CANCELLED' ? 'bg-orange-100 text-orange-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {reservation.status.name}
                    </span>
                  </td>
                  <td className="p-3 text-textPrimary text-sm max-w-xs truncate">
                    {reservation.purpose}
                  </td>
                  <td className="p-3">
                    <div className="flex space-x-2">
                      {reservation.status.name === 'PENDING' && (
                        <>
                          <button 
                            onClick={() => handleApprove(reservation.id)}
                            className="bg-green-100 border border-green-300 hover:bg-green-200 transition-all duration-200 px-3 py-1 rounded-lg text-sm font-medium text-green-700"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => handleReject(reservation.id)}
                            className="bg-red-100 border border-red-300 hover:bg-red-200 transition-all duration-200 px-3 py-1 rounded-lg text-sm font-medium text-red-700"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {reservation.status.name === 'APPROVED' && (
                        <button 
                          onClick={() => handleCancel(reservation.id)}
                          className="bg-yellow-100 border border-yellow-300 hover:bg-yellow-200 transition-all duration-200 px-3 py-1 rounded-lg text-sm font-medium text-yellow-700"
                        >
                          Cancel
                        </button>
                      )}
                      <button className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-3 py-1 rounded-lg text-sm font-medium">
                        View
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reservations;
