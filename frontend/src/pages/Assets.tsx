import React, { useState, useEffect } from 'react';
import { assetsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { Asset } from '../types';

interface Props {
  // No props
}

const Assets: React.FC<Props> = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const { logout } = useAuth();

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const response = await assetsAPI.getAll();
        setAssets(response.data);
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch assets';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssets();
  }, []);

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (asset.licensePlate && asset.licensePlate.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         asset.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || asset.status.name === statusFilter;
    const matchesType = typeFilter === 'all' || asset.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-xl text-textPrimary">Loading assets...</div>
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
          <h1 className="text-3xl font-bold text-textPrimary">Assets Management</h1>
          <p className="text-gray-600 mt-2">Manage your fleet assets and track their status</p>
        </div>
        <div className="flex space-x-3">
          <button className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-4 py-2 rounded-xl font-medium">
            Add New Asset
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">Search</label>
            <input
              type="text"
              placeholder="Search by name, license plate, or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">Type</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white"
            >
              <option value="all">All Types</option>
              <option value="SUV">SUV</option>
              <option value="Sedan">Sedan</option>
              <option value="Van">Van</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white"
            >
              <option value="all">All Status</option>
              <option value="AVAILABLE">Available</option>
              <option value="RESERVED">Reserved</option>
              <option value="IN_USE">In Use</option>
              <option value="MAINTENANCE">Maintenance</option>
            </select>
          </div>
        </div>
      </div>

      {/* Assets Table */}
      <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-textPrimary">
            All Assets ({filteredAssets.length})
          </h2>
          <div className="text-sm text-gray-600">
            Showing {filteredAssets.length} of {assets.length} assets
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full border border-borderSoft rounded-xl overflow-hidden">
            <thead className="bg-elementBg">
              <tr>
                <th className="p-3 text-left text-textPrimary">Name</th>
                <th className="p-3 text-left text-textPrimary">Type</th>
                <th className="p-3 text-left text-textPrimary">License Plate</th>
                <th className="p-3 text-left text-textPrimary">Status</th>
                <th className="p-3 text-left text-textPrimary">Description</th>
                <th className="p-3 text-left text-textPrimary">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.map((asset) => (
                <tr key={asset.id} className="border-t border-borderSoft hover:bg-primarySoft">
                  <td className="p-3 text-textPrimary font-medium">{asset.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {asset.type}
                  </td>
                  <td className="p-3 text-textPrimary">{asset.licensePlate}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      asset.status?.name === 'AVAILABLE' ? 'bg-green-100 text-green-800' :
                      asset.status?.name === 'IN_USE' ? 'bg-blue-100 text-blue-800' :
                      asset.status?.name === 'MAINTENANCE' ? 'bg-yellow-100 text-yellow-800' :
                      asset.status?.name === 'RESERVED' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {asset.status?.name?.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-3 text-textPrimary text-sm">{asset.type}</td>
                  <td className="p-3">
                    <div className="flex space-x-2">
                      <button className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-3 py-1 rounded-lg text-sm font-medium">
                        Edit
                      </button>
                      <button className="bg-red-100 border border-red-300 hover:bg-red-200 transition-all duration-200 px-3 py-1 rounded-lg text-sm font-medium text-red-700">
                        Delete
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

export default Assets;
