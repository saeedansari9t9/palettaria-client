import { useState, useEffect } from 'react';
import { Navigate, useParams, useNavigate, Link } from 'react-router-dom';
import { useAuthStore, useOrderStore, useProductStore, CATEGORIES } from '../store';
import {
  LayoutDashboard, Package, ShoppingBag, Users, Settings,
  TrendingUp, Eye, EyeOff, Edit2, Trash2, Check, X, Search,
  ChevronDown, Download, Plus, BarChart3, Clock,
  CheckCircle, Truck, XCircle, Image as ImageIcon, Loader2,
  ToggleRight, ToggleLeft, ArrowLeft
} from 'lucide-react';
import toast from 'react-hot-toast';

import logo from '../assets/logo.png';

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLOR = {
  pending:    'bg-amber-100 text-amber-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped:    'bg-indigo-100 text-indigo-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
};
const PAYMENT_COLOR = {
  paid:                 'bg-green-100 text-green-700',
  unpaid:               'bg-gray-100 text-gray-600',
  pending_verification: 'bg-amber-100 text-amber-700',
};

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>{icon}</div>
        {sub && <span className="text-xs text-green-600 font-semibold bg-green-50 px-2 py-0.5 rounded-full">{sub}</span>}
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-0.5">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}

// ── Orders Tab ───────────────────────────────────────────────────────────────
function OrdersTab() {
  const { orders, updateOrder, deleteOrder } = useOrderStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  const filtered = orders.filter(o => {
    const q = search.toLowerCase();
    const matchQ = !q || o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q) || o.phone?.includes(q);
    const matchS = statusFilter === 'all' || o.status === statusFilter;
    return matchQ && matchS;
  });

  const startEdit = (order) => {
    setEditingId(order.id);
    setEditData({ status: order.status, paymentStatus: order.paymentStatus });
  };
  const saveEdit = (id) => {
    updateOrder(id, editData);
    setEditingId(null);
  };

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9 py-2.5 text-sm"
            placeholder="Search order ID, customer, phone…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input py-2.5 text-sm w-auto cursor-pointer"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-100">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Order ID', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(order => (
              <tr key={order.id} className="bg-white hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-3 font-semibold text-brand-600 whitespace-nowrap">{order.id}</td>
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{order.customer}</div>
                  <div className="text-xs text-gray-500">{order.phone}</div>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {order.items.map((i, idx) => (
                    <div key={idx} className="whitespace-nowrap">{i.name} ×{i.qty}</div>
                  ))}
                </td>
                <td className="px-4 py-3 font-semibold text-gray-900 whitespace-nowrap">Rs. {order.total.toLocaleString()}</td>

                {/* Payment */}
                <td className="px-4 py-3">
                  <div className="text-xs font-semibold text-gray-900 capitalize mb-1">
                    {order.paymentMethod?.replace('_', ' ') || 'COD'}
                  </div>
                  {editingId === order.id ? (
                    <select
                      className="input py-1 text-[10px] w-auto h-7"
                      value={editData.paymentStatus}
                      onChange={e => setEditData(d => ({ ...d, paymentStatus: e.target.value }))}
                    >
                      {['paid', 'unpaid', 'pending_verification'].map(s => (
                        <option key={s} value={s}>{s.replace('_', ' ')}</option>
                      ))}
                    </select>
                  ) : (
                    <span className={`badge text-[10px] uppercase tracking-tighter ${PAYMENT_COLOR[order.paymentStatus] || 'bg-gray-100 text-gray-600'} whitespace-nowrap`}>
                      {order.paymentStatus?.replace('_', ' ') || 'unpaid'}
                    </span>
                  )}
                </td>

                {/* Order Status */}
                <td className="px-4 py-3">
                  {editingId === order.id ? (
                    <select
                      className="input py-1 text-xs w-auto"
                      value={editData.status}
                      onChange={e => setEditData(d => ({ ...d, status: e.target.value }))}
                    >
                      {STATUS_OPTIONS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                    </select>
                  ) : (
                    <span className={`badge capitalize ${STATUS_COLOR[order.status]}`}>{order.status}</span>
                  )}
                </td>

                <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                  {new Date(order.createdAt).toLocaleDateString('en-PK', { day: '2-digit', month: 'short' })}
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    {editingId === order.id ? (
                      <>
                        <button onClick={() => saveEdit(order.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                          <Check size={15} />
                        </button>
                        <button onClick={() => setEditingId(null)} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                          <X size={15} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => startEdit(order)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit status">
                          <Edit2 size={15} />
                        </button>
                        <button onClick={() => { if (window.confirm('Delete order?')) deleteOrder(order.id); }} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-500">No orders found</div>
        )}
      </div>
    </div>
  );
}

// ── Products Tab ─────────────────────────────────────────────────────────────
function ProductsTab({ products, onAdd, onEdit, onView, onDelete, onToggleStatus }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-5">
        <h3 className="font-semibold text-gray-900">Product Catalogue ({products.length})</h3>
        <button onClick={onAdd} className="btn-primary text-sm py-2">
          <Plus size={16} /> Add Product
        </button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-gray-100">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {products.map(p => (
              <tr key={p._id || p.id} className="bg-white hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div>
                      <div className="font-medium text-gray-900">{p.name}</div>
                      {p.featured && <span className="text-[10px] text-brand-600 font-bold uppercase tracking-tighter">Featured</span>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">{p.category}</td>
                <td className="px-4 py-3 font-semibold">
                  Rs. {p.price.toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${p.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${p.active !== false ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                    {p.active !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={() => onView(p)} 
                      className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye size={15} />
                    </button>
                    <button 
                      onClick={() => onEdit(p)} 
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit Product"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button 
                      onClick={() => onToggleStatus(p)} 
                      className={`p-1.5 transition-colors ${p.active !== false ? 'text-brand-600' : 'text-gray-400'}`}
                      title={p.active !== false ? 'Deactivate' : 'Activate'}
                    >
                      {p.active !== false ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                    </button>
                    <button 
                      onClick={() => { if (window.confirm('Delete product?')) onDelete(p._id || p.id); }} 
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Product"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── View Product Modal ──────────────────────────────────────────────────────
function ViewProductModal({ isOpen, onClose, product }) {
  if (!isOpen || !product) return null;
  
  const images = (product.images && product.images.length > 0) ? product.images : [product.image];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-fade-in">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-display text-xl font-bold text-gray-900">Product Details</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex gap-4 overflow-x-auto pb-4">
            {images.map((img, i) => (
              <img key={i} src={img} alt={product.name} className="w-32 h-32 shrink-0 rounded-xl object-cover border border-gray-100 shadow-sm" />
            ))}
          </div>
          <div>
            <h4 className="text-xl font-bold text-gray-900">{product.name}</h4>
            <p className="text-brand-600 font-semibold">{product.category}</p>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-lg font-bold text-gray-900">Rs. {product.price.toLocaleString()}</span>
                {product.originalPrice && <span className="text-sm text-gray-400 line-through">Rs. {product.originalPrice.toLocaleString()}</span>}
              </div>
            </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-400 uppercase font-bold mb-1">Status</div>
              <span className={`badge ${product.active !== false ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                {product.active !== false ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-400 uppercase font-bold mb-1">Stock</div>
              <span className={`badge ${product.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-400 uppercase font-bold mb-1">Description</div>
            <p className="text-sm text-gray-600 leading-relaxed">{product.description || 'No description provided.'}</p>
          </div>
          {product.tags && product.tags.length > 0 && (
            <div>
              <div className="text-xs text-gray-400 uppercase font-bold mb-2">Tags</div>
              <div className="flex flex-wrap gap-2">
                {product.tags.map(t => <span key={t} className="px-2 py-1 bg-brand-50 text-brand-700 rounded-md text-[10px] font-bold uppercase tracking-tight">#{t}</span>)}
              </div>
            </div>
          )}
        </div>
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 text-center">
          <button onClick={onClose} className="btn-primary w-full justify-center">Close Preview</button>
        </div>
      </div>
    </div>
  );
}

// ── Product Modal (Add/Edit) ─────────────────────────────────────────────────
function ProductModal({ isOpen, onClose, onSave, product }) {
  const [form, setForm] = useState({ name: '', category: 'Clay Art', price: '', originalPrice: '', description: '', featured: false, inStock: true, active: true });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        category: product.category || 'Clay Art',
        price: product.price || '',
        originalPrice: product.originalPrice || '',
        description: product.description || '',
        featured: !!product.featured,
        inStock: product.inStock !== false,
        active: product.active !== false
      });
      setImages([]);
    } else {
      setForm({ name: '', category: 'Clay Art', price: '', originalPrice: '', description: '', featured: false, inStock: true, active: true });
      setImages([]);
    }
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!product && images.length === 0) return toast.error('Please select at least 1 image');
    if (images.length > 5) return toast.error('Maximum 5 images allowed');
    
    setLoading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    
    if (images.length > 0) {
      images.forEach(img => fd.append('images', img));
    }

    const res = await onSave(product ? (product._id || product.id) : fd, product ? fd : undefined);
    setLoading(false);
    if (res.ok) {
      toast.success(product ? 'Product updated!' : 'Product added!');
      onClose();
    } else {
      toast.error(res.error);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-slide-up">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-display text-xl font-bold text-gray-900">{product ? 'Edit Product' : 'Add New Product'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Product Name</label>
              <input required className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Price (Rs.)</label>
              <input required type="number" className="input" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input h-24 resize-none" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
          </div>
          <div>
            <label className="label">Product Images (Min: 1, Max: 5) {product && '(Optional if not changing)'}</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl hover:border-brand-400 transition-colors cursor-pointer relative">
              <input 
                type="file" 
                multiple 
                className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                onChange={e => {
                  const newFiles = Array.from(e.target.files);
                  setImages(prev => {
                    const combined = [...prev, ...newFiles];
                    if (combined.length > 5) {
                      toast.error('Maximum 5 images allowed');
                      return combined.slice(0, 5);
                    }
                    return combined;
                  });
                }} 
                accept="image/*" 
              />
              <div className="space-y-1 text-center">
                <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                <div className="flex text-sm text-gray-600 justify-center">
                  <span className="text-brand-600 font-semibold">
                    {images.length > 0 ? 'Add more files' : (product ? 'Change images' : 'Upload files')}
                  </span>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB each</p>
              </div>
            </div>
            
            {images.length > 0 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                {images.map((file, i) => (
                  <div key={i} className="relative w-16 h-16 shrink-0">
                    <img 
                      src={URL.createObjectURL(file)} 
                      alt="" 
                      className="w-full h-full object-cover rounded-lg border border-gray-200" 
                    />
                    <button 
                      type="button" 
                      onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs shadow-sm hover:bg-red-600 z-20"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={e => setForm({...form, featured: e.target.checked})} className="w-4 h-4 accent-brand-500" />
              <span className="text-sm font-medium text-gray-700">Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.inStock} onChange={e => setForm({...form, inStock: e.target.checked})} className="w-4 h-4 accent-brand-500" />
              <span className="text-sm font-medium text-gray-700">In Stock</span>
            </label>
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center py-2.5">Cancel</button>
            <button disabled={loading} type="submit" className="btn-primary flex-1 justify-center py-2.5">
              {loading ? <Loader2 className="animate-spin" size={18} /> : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ComingSoon({ title, icon: Icon }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-20 h-20 bg-brand-50 text-brand-500 rounded-full flex items-center justify-center mb-6 animate-pulse">
        <Icon size={40} />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
      <p className="text-gray-500 max-w-sm">This section is currently under development. We're painting something beautiful for you!</p>
      <div className="mt-8 flex gap-2">
        <span className="w-2 h-2 bg-brand-300 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
        <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
        <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce"></span>
      </div>
    </div>
  );
}

// ── Analytics Tab ─────────────────────────────────────────────────────────────
function AnalyticsTab({ orders, products }) {
  const total = orders?.reduce((s, o) => s + (o.total || 0), 0) || 0;
  const delivered = orders?.filter(o => o.status === 'delivered').length || 0;
  const pending = orders?.filter(o => o.status === 'pending').length || 0;
  
  const catSales = products?.reduce((acc, p) => {
    const sold = orders?.flatMap(o => o.items || []).filter(i => (i.id === (p._id || p.id))).reduce((s, i) => s + (i.qty || 0), 0) || 0;
    if (!acc[p.category]) acc[p.category] = 0;
    acc[p.category] += sold;
    return acc;
  }, {}) || {};

  const maxSales = Math.max(...Object.values(catSales), 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5 text-center">
          <div className="text-2xl font-bold text-brand-600">Rs. {total.toLocaleString()}</div>
          <div className="text-sm text-gray-500 mt-1">Total Revenue</div>
        </div>
        <div className="card p-5 text-center">
          <div className="text-2xl font-bold text-green-600">{delivered}</div>
          <div className="text-sm text-gray-500 mt-1">Orders Delivered</div>
        </div>
        <div className="card p-5 text-center">
          <div className="text-2xl font-bold text-amber-600">{pending}</div>
          <div className="text-sm text-gray-500 mt-1">Orders Pending</div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Sales by Category</h3>
        <div className="space-y-3">
          {Object.entries(catSales).map(([cat, qty]) => (
            <div key={cat}>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-gray-700">{cat}</span>
                <span className="text-gray-500">{qty} sold</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full transition-all duration-700"
                  style={{ width: `${(qty / maxSales) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Recent Orders</h3>
        <div className="space-y-3">
          {orders.slice(0, 5).map(o => (
            <div key={o.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div>
                <span className="font-semibold text-brand-600 text-sm">{o.id}</span>
                <span className="text-gray-600 text-sm ml-2">{o.customer}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-900 text-sm">Rs. {o.total.toLocaleString()}</span>
                <span className={`badge capitalize text-xs ${STATUS_COLOR[o.status]}`}>{o.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main Admin Page ───────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard',    icon: <LayoutDashboard size={18} /> },
  { id: 'orders',    label: 'Orders',       icon: <ShoppingBag size={18} /> },
  { id: 'products',  label: 'Products',     icon: <Package size={18} /> },
  { id: 'analytics', label: 'Analytics',    icon: <BarChart3 size={18} /> },
  { id: 'users',     label: 'Users',        icon: <Users size={18} /> },
  { id: 'settings',  label: 'Settings',     icon: <Settings size={18} /> },
];

export default function AdminPage() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const activeTab = tab || 'dashboard';

  const user    = useAuthStore(s => s.user);
  const isAdmin = useAuthStore(s => s.isAdmin);
  const { orders, fetchOrders, loading: ordersLoading } = useOrderStore();
  const { products, fetchProducts, addProduct, updateProduct, deleteProduct, loading: productsLoading } = useProductStore();
  
  const [showProductModal, setShowProductModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    if (isAdmin) {
      fetchOrders();
      fetchProducts();
    }
  }, [isAdmin, fetchOrders, fetchProducts]);

  if (!user || !isAdmin) return <Navigate to="/login" />;

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const deliveredOrders = orders.filter(o => o.status === 'delivered').length;
  const processingOrders = orders.filter(o => o.status === 'processing').length;

  const handleEditProduct = (p) => {
    setSelectedProduct(p);
    setShowProductModal(true);
  };

  const handleViewProduct = (p) => {
    setSelectedProduct(p);
    setShowViewModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16 flex">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-gray-100 fixed top-16 bottom-0 flex flex-col py-4 z-30 shadow-sm hidden md:flex">
        <div className="px-4 mb-6 flex items-center gap-2">
          <img src={logo} alt="Logo" className="w-8 h-8 rounded-full object-cover" />
          <div>
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider leading-none mb-0.5">Admin Panel</div>
            <div className="text-xs font-bold text-gray-700 leading-none">palettaria.com</div>
          </div>
        </div>
        <nav className="flex-1 px-2 space-y-1">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => navigate(`/admin/${item.id}`)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === item.id
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>
        <div className="px-4 py-3 border-t border-gray-100 space-y-3">
          <Link to="/" className="flex items-center gap-2 text-xs text-brand-600 hover:text-brand-700 font-medium transition-colors">
            <ArrowLeft size={14} /> Back to Shop
          </Link>
          <div>
            <div className="text-xs text-gray-500">Logged in as</div>
            <div className="text-sm font-semibold text-gray-800">{user.name}</div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 md:ml-56 p-4 md:p-8">
        {/* Mobile tab bar */}
        <div className="flex gap-2 mb-6 overflow-x-auto md:hidden pb-2 no-scrollbar">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => navigate(`/admin/${item.id}`)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === item.id ? 'bg-brand-500 text-white' : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </div>

        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-500 text-sm mt-1">Welcome back, {user.name}! Here's your overview.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={<TrendingUp size={20} />} label="Total Revenue" value={`Rs. ${totalRevenue.toLocaleString()}`} sub="+24%" color="bg-brand-100 text-brand-600" />
              <StatCard icon={<ShoppingBag size={20} />} label="Total Orders" value={orders.length} sub={`${pendingOrders} pending`} color="bg-blue-100 text-blue-600" />
              <StatCard icon={<CheckCircle size={20} />} label="Delivered" value={deliveredOrders} color="bg-green-100 text-green-600" />
              <StatCard icon={<Package size={20} />} label="Processing" value={processingOrders} color="bg-amber-100 text-amber-600" />
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Quick order list */}
              <div className="card p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Latest Orders</h3>
                <div className="space-y-3">
                  {orders.slice(0, 5).map(o => (
                    <div key={o.id} className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-semibold text-brand-600">{o.id}</span>
                        <span className="text-sm text-gray-600 ml-2">{o.customer}</span>
                      </div>
                      <span className={`badge capitalize text-xs ${STATUS_COLOR[o.status]}`}>{o.status}</span>
                    </div>
                  ))}
                </div>
                <button onClick={() => setActiveTab('orders')} className="btn-ghost text-sm w-full justify-center mt-4">
                  View All Orders →
                </button>
              </div>
              {/* Top products */}
              <div className="card p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Top Products</h3>
                <div className="space-y-3">
                  {products.slice(0, 5).map(p => (
                    <div key={p._id || p.id} className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="w-9 h-9 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                        <p className="text-xs text-gray-500">Rs. {p.price.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">Order Management</h1>
            <OrdersTab />
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">Products</h1>
            <ProductsTab 
              products={products} 
              onAdd={() => { setSelectedProduct(null); setShowProductModal(true); }} 
              onEdit={handleEditProduct}
              onView={handleViewProduct}
              onDelete={deleteProduct}
              onToggleStatus={(p) => {
                const fd = new FormData();
                fd.append('active', p.active === false);
                updateProduct(p._id || p.id, fd);
              }}
            />
          </div>
        )}

        {activeTab === 'analytics' && (
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">Analytics</h1>
            <AnalyticsTab orders={orders} products={products} />
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">User Management</h1>
            <ComingSoon title="User Management" icon={Users} />
          </div>
        )}

        {activeTab === 'settings' && (
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">Settings</h1>
            <ComingSoon title="Admin Settings" icon={Settings} />
          </div>
        )}
      </main>

      <ProductModal 
        isOpen={showProductModal} 
        onClose={() => setShowProductModal(false)} 
        onSave={selectedProduct ? updateProduct : addProduct}
        product={selectedProduct}
      />

      <ViewProductModal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        product={selectedProduct}
      />
    </div>
  );
}
