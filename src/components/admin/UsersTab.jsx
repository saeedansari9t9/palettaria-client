import { useState, useEffect, useMemo } from 'react';
import { useUserStore, useAuthStore } from '../../store';
import {
  Users, UserCheck, Shield, ShieldAlert, ShieldCheck,
  Search, Plus, Trash2, Eye, ShoppingBag, DollarSign,
  Calendar, Mail, Phone, Clock, AlertCircle, X, Check,
  ChevronRight, ArrowUpDown, Filter, Sparkles, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function UsersTab() {
  const { users, loading, fetchUsers, addUser, updateUserRole, deleteUser } = useUserStore();
  const { user: currentUser } = useAuthStore();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all'); // all | user | admin
  const [orderFilter, setOrderFilter] = useState('all'); // all | with_orders | no_orders
  const [sortBy, setSortBy] = useState('latest'); // latest | orders | spent | name

  // Modals state
  const [selectedUserOrders, setSelectedUserOrders] = useState(null);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // New user form state
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });
  const [submittingUser, setSubmittingUser] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Summary Metrics
  const stats = useMemo(() => {
    const totalUsers = users.length;
    const adminCount = users.filter(u => u.role === 'admin').length;
    const customersWithOrders = users.filter(u => (u.ordersCount || 0) > 0).length;
    const totalRevenue = users.reduce((sum, u) => sum + (Number(u.totalSpent) || 0), 0);

    return { totalUsers, adminCount, customersWithOrders, totalRevenue };
  }, [users]);

  // Filtered & Sorted Users
  const filteredUsers = useMemo(() => {
    return users
      .filter(u => {
        const q = search.toLowerCase().trim();
        const matchesQuery = !q ||
          u.name?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q);

        const matchesRole = roleFilter === 'all' || u.role === roleFilter;

        let matchesOrder = true;
        if (orderFilter === 'with_orders') {
          matchesOrder = (u.ordersCount || 0) > 0;
        } else if (orderFilter === 'no_orders') {
          matchesOrder = (u.ordersCount || 0) === 0;
        }

        return matchesQuery && matchesRole && matchesOrder;
      })
      .sort((a, b) => {
        if (sortBy === 'orders') return (b.ordersCount || 0) - (a.ordersCount || 0);
        if (sortBy === 'spent') return (b.totalSpent || 0) - (a.totalSpent || 0);
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [users, search, roleFilter, orderFilter, sortBy]);

  // Handlers
  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim() || !newUserForm.password) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (newUserForm.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setSubmittingUser(true);
    const res = await addUser(newUserForm);
    setSubmittingUser(false);

    if (res.ok) {
      toast.success(`User ${newUserForm.name} created successfully!`);
      setIsAddUserOpen(false);
      setNewUserForm({ name: '', email: '', password: '', role: 'user' });
    } else {
      toast.error(res.error || 'Failed to create user');
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    const res = await deleteUser(userToDelete._id || userToDelete.id);
    if (res.ok) {
      toast.success('User deleted successfully');
      setUserToDelete(null);
    } else {
      toast.error(res.error || 'Failed to delete user');
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Top Metrics ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 bg-gradient-to-br from-white to-gray-50/50 border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Users</span>
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Users size={20} />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.totalUsers}</div>
          <p className="text-xs text-gray-400 mt-1">Registered customer & admin accounts</p>
        </div>

        <div className="card p-5 bg-gradient-to-br from-white to-emerald-50/20 border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Active Buyers</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShoppingBag size={20} />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.customersWithOrders}</div>
          <p className="text-xs text-gray-400 mt-1">Users who placed at least 1 order</p>
        </div>

        <div className="card p-5 bg-gradient-to-br from-white to-purple-50/20 border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-purple-700 uppercase tracking-wider">Administrators</span>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.adminCount}</div>
          <p className="text-xs text-gray-400 mt-1">With full admin panel permissions</p>
        </div>

        <div className="card p-5 bg-gradient-to-br from-white to-amber-50/20 border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Customer Spend</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">Rs. {stats.totalRevenue.toLocaleString()}</div>
          <p className="text-xs text-gray-400 mt-1">Combined purchases across accounts</p>
        </div>
      </div>

      {/* ── Search & Filter Controls ─────────────────────────────────── */}
      <div className="card p-4 border border-gray-100 shadow-xs">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex flex-1 flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="text-xs font-medium bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:outline-none focus:border-brand-500"
              >
                <option value="all">All Roles</option>
                <option value="user">Customers Only</option>
                <option value="admin">Admins Only</option>
              </select>

              <select
                value={orderFilter}
                onChange={(e) => setOrderFilter(e.target.value)}
                className="text-xs font-medium bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:outline-none focus:border-brand-500"
              >
                <option value="all">All Order History</option>
                <option value="with_orders">Has Orders (≥ 1)</option>
                <option value="no_orders">No Orders Yet (0)</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs font-medium bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:outline-none focus:border-brand-500"
              >
                <option value="latest">Sort: Recently Joined</option>
                <option value="orders">Sort: Most Orders</option>
                <option value="spent">Sort: Highest Spent</option>
                <option value="name">Sort: Name (A-Z)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchUsers()}
              className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-colors"
              title="Refresh users list"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin text-brand-500' : ''} />
            </button>
            <button
              onClick={() => setIsAddUserOpen(true)}
              className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5 shadow-brand cursor-pointer whitespace-nowrap"
            >
              <Plus size={15} /> Add User
            </button>
          </div>
        </div>
      </div>

      {/* ── Users Table ──────────────────────────────────────────────── */}
      <div className="card overflow-hidden border border-gray-100 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                <th className="py-3 px-5">User Profile</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Orders Placed</th>
                <th className="py-3 px-4">Total Spent</th>
                <th className="py-3 px-4">Last Order</th>
                <th className="py-3 px-4">Registered Date</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    <RefreshCw size={24} className="animate-spin text-brand-500 mx-auto mb-2" />
                    Loading registered users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    <Users size={32} className="mx-auto mb-2 text-gray-300" />
                    No users match your current search or filters.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isSelf = currentUser?.email?.toLowerCase() === u.email?.toLowerCase();
                  const ordersCount = u.ordersCount || 0;
                  const totalSpent = Number(u.totalSpent) || 0;
                  const initials = (u.name || 'User')
                    .split(' ')
                    .map(n => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2);

                  return (
                    <tr key={u._id || u.id} className="hover:bg-gray-50/50 transition-colors group">
                      {/* Name & Email */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-2xs ${
                            u.role === 'admin'
                              ? 'bg-gradient-to-tr from-purple-600 to-indigo-500 text-white'
                              : 'bg-gradient-to-tr from-brand-500 to-pink-400 text-white'
                          }`}>
                            {initials}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900 flex items-center gap-2">
                              {u.name}
                              {isSelf && (
                                <span className="bg-brand-50 text-brand-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-brand-200/50">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gray-400 flex items-center gap-1">
                              <Mail size={11} className="text-gray-300" />
                              {u.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-3.5 px-4">
                        {u.role === 'admin' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200/50">
                            <Shield size={12} className="text-purple-600" /> Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                            <UserCheck size={12} className="text-gray-500" /> Customer
                          </span>
                        )}
                      </td>

                      {/* Orders Count with View Button */}
                      <td className="py-3.5 px-4">
                        {ordersCount > 0 ? (
                          <button
                            onClick={() => setSelectedUserOrders(u)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/50 transition-colors cursor-pointer group/btn"
                            title="Click to view full order details"
                          >
                            <ShoppingBag size={12} />
                            {ordersCount} {ordersCount === 1 ? 'Order' : 'Orders'}
                            <ChevronRight size={12} className="text-emerald-500 group-hover/btn:translate-x-0.5 transition-transform" />
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400 italic bg-gray-50 px-2 py-1 rounded-md">
                            No orders yet
                          </span>
                        )}
                      </td>

                      {/* Total Spent */}
                      <td className="py-3.5 px-4">
                        {totalSpent > 0 ? (
                          <span className="font-semibold text-gray-900 text-xs">
                            Rs. {totalSpent.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </td>

                      {/* Last Order Date */}
                      <td className="py-3.5 px-4">
                        {u.lastOrder ? (
                          <div>
                            <span className="text-xs font-semibold text-brand-600">
                              {u.lastOrder.id}
                            </span>
                            <div className="text-[11px] text-gray-400">
                              {new Date(u.lastOrder.createdAt).toLocaleDateString('en-US', {
                                month: 'short', day: 'numeric', year: 'numeric'
                              })}
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">Never</span>
                        )}
                      </td>

                      {/* Registered Date */}
                      <td className="py-3.5 px-4 text-xs text-gray-500">
                        {u.createdAt ? (
                          new Date(u.createdAt).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric'
                          })
                        ) : (
                          '—'
                        )}
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {ordersCount > 0 && (
                            <button
                              onClick={() => setSelectedUserOrders(u)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-brand-600 hover:bg-brand-50 transition-colors cursor-pointer"
                              title="View Customer Order Details"
                            >
                              <Eye size={15} />
                            </button>
                          )}

                          {/* Delete Account */}
                          <button
                            disabled={isSelf}
                            onClick={() => setUserToDelete(u)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isSelf
                                ? 'text-gray-200 cursor-not-allowed'
                                : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                            }`}
                            title={isSelf ? 'Cannot delete own account' : 'Delete User'}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Modal: User Orders Details ───────────────────────────────── */}
      {selectedUserOrders && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold text-sm">
                  {selectedUserOrders.name?.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">{selectedUserOrders.name}'s Orders</h3>
                  <p className="text-xs text-gray-400">{selectedUserOrders.email} • {selectedUserOrders.ordersCount} total orders</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUserOrders(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body: Stats & Orders List */}
            <div className="p-5 overflow-y-auto space-y-4">
              <div className="grid grid-cols-3 gap-3 bg-brand-50/40 p-3 rounded-xl border border-brand-100/50 text-center">
                <div>
                  <div className="text-[11px] font-semibold text-gray-500 uppercase">Orders</div>
                  <div className="text-lg font-bold text-gray-900">{selectedUserOrders.ordersCount}</div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-gray-500 uppercase">Total Spent</div>
                  <div className="text-lg font-bold text-brand-600">Rs. {Number(selectedUserOrders.totalSpent || 0).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-gray-500 uppercase">Average Order</div>
                  <div className="text-lg font-bold text-gray-900">
                    Rs. {selectedUserOrders.ordersCount ? Math.round(Number(selectedUserOrders.totalSpent || 0) / selectedUserOrders.ordersCount).toLocaleString() : 0}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Order History</h4>
                {selectedUserOrders.orders && selectedUserOrders.orders.length > 0 ? (
                  selectedUserOrders.orders.map((ord) => (
                    <div key={ord.id} className="p-4 rounded-xl border border-gray-100 hover:border-brand-200 bg-white transition-all space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-gray-900">{ord.id}</span>
                          <span className="text-xs text-gray-400">
                            {new Date(ord.createdAt).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-sm text-gray-900">Rs. {Number(ord.total).toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className={`px-2 py-0.5 rounded-full font-semibold capitalize ${
                          ord.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          ord.status === 'shipped' ? 'bg-indigo-100 text-indigo-700' :
                          ord.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                          ord.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          Status: {ord.status}
                        </span>

                        <span className={`px-2 py-0.5 rounded-full font-semibold capitalize ${
                          ord.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                          ord.paymentStatus === 'advance_received' ? 'bg-indigo-100 text-indigo-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          Payment: {ord.paymentStatus?.replace('_', ' ') || 'unpaid'}
                        </span>

                        {ord.paymentMethod && (
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium capitalize">
                            Method: {ord.paymentMethod}
                          </span>
                        )}
                      </div>

                      {ord.items && ord.items.length > 0 && (
                        <div className="pt-2 border-t border-gray-50">
                          <div className="text-[11px] font-semibold text-gray-400 mb-1">Purchased Items ({ord.items.length}):</div>
                          <div className="space-y-1">
                            {ord.items.map((it, idx) => (
                              <div key={idx} className="flex justify-between text-xs text-gray-600 bg-gray-50/60 px-2 py-1 rounded-md">
                                <span>{it.qty || 1}x {it.name || it.id}</span>
                                <span className="font-medium text-gray-800">Rs. {Number(it.price * (it.qty || 1)).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-400 py-4 text-center">No order records found for this account.</p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-end rounded-b-2xl">
              <button
                onClick={() => setSelectedUserOrders(null)}
                className="btn-secondary py-2 px-4 text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Add New User ───────────────────────────────────────── */}
      {isAddUserOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-gray-900 text-base">Add New Account</h3>
                <p className="text-xs text-gray-400">Create a customer or admin account manually</p>
              </div>
              <button
                onClick={() => setIsAddUserOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ayesha Khan"
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ayesha@example.com"
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Initial Password (min 6 characters)</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>



              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddUserOpen(false)}
                  className="btn-secondary py-2 px-4 text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingUser}
                  className="btn-primary py-2 px-5 text-xs shadow-brand cursor-pointer flex items-center gap-1.5"
                >
                  {submittingUser ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}



      {/* ── Modal: Delete User Confirmation ───────────────────────────── */}
      {userToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 mx-auto flex items-center justify-center mb-4">
              <Trash2 size={24} />
            </div>
            <h3 className="font-bold text-gray-900 text-base mb-1">Delete Account?</h3>
            <p className="text-xs text-gray-500 mb-6">
              Are you sure you want to delete <span className="font-semibold text-gray-800">{userToDelete.name}</span> ({userToDelete.email})? This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setUserToDelete(null)}
                className="btn-secondary flex-1 py-2 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteUser}
                className="flex-1 py-2 text-xs font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
