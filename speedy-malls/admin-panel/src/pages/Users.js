import React, { useState, useEffect } from 'react';
import adminApi from '../utils/api';
import { Search, Star, Crown, Award, Edit2, Save, X } from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ user_level: '', discount_rate: 0 });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await adminApi.get('/admin/users');
      setUsers(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (userId) => {
    try {
      await adminApi.put(`/admin/users/${userId}`, {
        user_level: editForm.user_level,
        discount_rate: editForm.discount_rate,
        is_active: true,
      });
      setEditingUser(null);
      fetchUsers();
    } catch (error) {
      console.error(error);
    }
  };

  const getLevelIcon = (level) => {
    switch (level) {
      case 'vip': return <Star className="w-5 h-5 text-yellow-500" />;
      case 'svip': return <Crown className="w-5 h-5 text-purple-500" />;
      default: return <Award className="w-5 h-5 text-gray-500" />;
    }
  };

  const filteredUsers = users.filter(u =>
    u.username?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.telegram?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Users</h1>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users..."
          className="admin-input pl-10 w-full max-w-md"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
        </div>
      ) : (
        <div className="admin-card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-gray-700">
                <th className="pb-3 pr-4">User</th>
                <th className="pb-3 pr-4">Contact</th>
                <th className="pb-3 pr-4">Region</th>
                <th className="pb-3 pr-4">Level</th>
                <th className="pb-3 pr-4">Discount</th>
                <th className="pb-3 pr-4">Joined</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-gray-700/50">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                        <span className="font-bold">{user.username[0]?.toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-medium">{user.username}</p>
                        <p className="text-gray-500 text-xs">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-gray-400">
                    <p>Telegram: {user.telegram || 'N/A'}</p>
                    <p>WhatsApp: {user.whatsapp || 'N/A'}</p>
                  </td>
                  <td className="py-3 pr-4 text-gray-400">{user.region}</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      {getLevelIcon(user.user_level)}
                      <span className="capitalize">{user.user_level}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4">{(user.discount_rate * 100).toFixed(0)}%</td>
                  <td className="py-3 pr-4 text-gray-400">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3">
                    {editingUser === user.id ? (
                      <div className="flex items-center gap-2">
                        <select
                          value={editForm.user_level}
                          onChange={(e) => setEditForm({ ...editForm, user_level: e.target.value })}
                          className="admin-input w-24 text-xs py-1"
                        >
                          <option value="normal">Normal</option>
                          <option value="vip">VIP</option>
                          <option value="svip">SVIP</option>
                        </select>
                        <input
                          type="number"
                          value={editForm.discount_rate}
                          onChange={(e) => setEditForm({ ...editForm, discount_rate: parseFloat(e.target.value) })}
                          className="admin-input w-16 text-xs py-1"
                          step="0.01"
                          min="0"
                          max="1"
                        />
                        <button onClick={() => handleUpdate(user.id)} className="text-green-400">
                          <Save className="w-4 h-4" />
                        </button>
                        <button onClick={() => setEditingUser(null)} className="text-gray-400">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingUser(user.id);
                          setEditForm({ user_level: user.user_level, discount_rate: user.discount_rate });
                        }}
                        className="text-blue-400 hover:text-blue-300"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Users;
