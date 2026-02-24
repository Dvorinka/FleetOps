import React, { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { User } from '../types';

const UsersManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await usersAPI.getAll();
        setUsers(response.data);
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch users';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter(user => {
    const matchesSearch = `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role.name === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'MANAGER':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'EMPLOYEE':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'INACTIVE':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setShowAddUserModal(true);
  };

  const handleDeleteUser = (userId: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(user => user.id !== userId));
    }
  };

  const handleToggleUserStatus = (userId: number) => {
    setUsers(users.map(user => 
      user.id === userId 
        ? { ...user, status: user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' }
        : user
    ));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-xl text-textPrimary">Loading users...</div>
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
          <h1 className="text-3xl font-bold text-textPrimary">Users Management</h1>
          <p className="text-gray-600 mt-2">Manage user accounts and permissions</p>
        </div>
        <button 
          onClick={() => setShowAddUserModal(true)}
          className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-4 py-2 rounded-xl font-medium"
        >
          Add New User
        </button>
      </div>

      {/* Filters */}
      <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">Search</label>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">Role</label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white"
            >
              <option value="all">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="EMPLOYEE">Employee</option>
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
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border border-borderSoft rounded-xl overflow-hidden">
            <thead className="bg-elementBg">
              <tr>
                <th className="p-3 text-left text-textPrimary">User</th>
                <th className="p-3 text-left text-textPrimary">Role</th>
                <th className="p-3 text-left text-textPrimary">Status</th>
                <th className="p-3 text-left text-textPrimary">Created</th>
                <th className="p-3 text-left text-textPrimary">Last Login</th>
                <th className="p-3 text-left text-textPrimary">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-t border-borderSoft hover:bg-primarySoft">
                  <td className="p-3">
                    <div>
                      <div className="font-medium text-textPrimary">{user.firstName} {user.lastName}</div>
                      <div className="text-sm text-gray-600">{user.email}</div>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getRoleColor(user.role.name)}`}>
                      {user.role.name}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(user.status)}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="p-3 text-textPrimary">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="p-3 text-textPrimary">
                    {user.lastLogin ? formatDate(user.lastLogin) : 'Never'}
                  </td>
                  <td className="p-3">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleEditUser(user)}
                        className="bg-primarySoft border border-borderSoft hover:bg-primary hover:text-white transition-all duration-200 px-3 py-1 rounded-lg text-sm font-medium"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleToggleUserStatus(user.id)}
                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 border ${
                          user.status === 'ACTIVE' 
                            ? 'bg-yellow-100 border-yellow-300 hover:bg-yellow-200 text-yellow-700'
                            : 'bg-green-100 border-green-300 hover:bg-green-200 text-green-700'
                        }`}
                      >
                        {user.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </button>
                      {currentUser?.role === 'ADMIN' && user.id !== Number(currentUser?.id) && (
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          className="bg-red-100 border border-red-300 hover:bg-red-200 transition-all duration-200 px-3 py-1 rounded-lg text-sm font-medium text-red-700"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-textPrimary mb-6">
              {editingUser ? 'Edit User' : 'Add New User'}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-textPrimary mb-2">Name</label>
                <input
                  type="text"
                  defaultValue={editingUser ? `${editingUser.firstName} ${editingUser.lastName}` : ''}
                  className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                  placeholder="Enter full name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-textPrimary mb-2">Email</label>
                <input
                  type="email"
                  defaultValue={editingUser?.email}
                  className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                  placeholder="Enter email address"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-textPrimary mb-2">Role</label>
                <select
                  defaultValue={editingUser?.role?.name || 'EMPLOYEE'}
                  className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                >
                  <option value="EMPLOYEE">Employee</option>
                  <option value="MANAGER">Manager</option>
                  {currentUser?.role === 'ADMIN' && <option value="ADMIN">Admin</option>}
                </select>
              </div>
              
              {!editingUser && (
                <div>
                  <label className="block text-sm font-medium text-textPrimary mb-2">Password</label>
                  <input
                    type="password"
                    className="w-full px-4 py-2 border border-borderSoft rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                    placeholder="Enter password"
                  />
                </div>
              )}
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddUserModal(false);
                  setEditingUser(null);
                }}
                className="px-4 py-2 border border-borderSoft rounded-xl hover:bg-primarySoft transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Handle save logic here
                  setShowAddUserModal(false);
                  setEditingUser(null);
                }}
                className="px-4 py-2 bg-primary text-white rounded-xl hover:bg-buttonHover transition-colors duration-200"
              >
                {editingUser ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersManagement;
