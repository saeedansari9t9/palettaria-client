import { useState, useEffect, useMemo } from 'react';
import { Navigate, useParams, useNavigate, Link } from 'react-router-dom';
import { useAuthStore, useOrderStore, useProductStore, useCategoryStore } from '../store';
import {
  LayoutDashboard, Package, ShoppingBag, Users, Settings,
  TrendingUp, Eye, EyeOff, Edit2, Trash2, Check, X, Search,
  ChevronDown, Download, Plus, BarChart3, Clock,
  CheckCircle, Truck, XCircle, Image as ImageIcon, Loader2,
  ToggleRight, ToggleLeft, ArrowLeft, Sparkles, Layers, FolderPlus
} from 'lucide-react';
import toast from 'react-hot-toast';

import logo from '../assets/logo.png';
import UsersTab from '../components/admin/UsersTab';
import SettingsTab from '../components/admin/SettingsTab';
import AdminNavbar from '../components/admin/AdminNavbar';

export const DEFAULT_SPEC_KEYS = [
  { key: 'Size / Dimensions', placeholder: 'e.g. Width 31 inches, Height 31 inches' },
  { key: 'Material', placeholder: 'e.g. Pure Cotton Canvas / Ceramic Clay' },
  { key: 'Medium / Technique', placeholder: 'e.g. 100% Handmade Oil Painting, Palette Knife' },
  { key: 'Frame', placeholder: 'e.g. Antique Matt Silverish Frame / Unframed' },
  { key: 'Frame Material', placeholder: 'e.g. High quality P.S material' },
  { key: 'Frame Glass', placeholder: 'e.g. No (Handmade Paintings don\'t require Glass)' },
  { key: 'Backing', placeholder: 'e.g. MDF (Wood)' },
  { key: 'Hanger / Mounting', placeholder: 'e.g. Metal Hangers / Ready to mount on wall' },
  { key: 'Finish / Coating', placeholder: 'e.g. Gloss Varnish Sealed / Matte Protective Layer' },
  { key: 'Care Instructions', placeholder: 'e.g. Wipe gently with a soft dry cloth' },
];

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLOR = {
  pending:    'bg-amber-100 text-amber-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped:    'bg-indigo-100 text-indigo-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
};
const PAYMENT_COLOR = {
  paid:                 'bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-semibold',
  unpaid:               'bg-gray-100 text-gray-600 border border-gray-200/60 font-semibold',
  pending_verification: 'bg-amber-50 text-amber-700 border border-amber-200/60 font-semibold',
  advance_received:     'bg-indigo-50 text-indigo-700 border border-indigo-200/60 font-semibold',
};

const PAYMENT_STATUS_OPTIONS = [
  { value: 'unpaid',               label: 'Unpaid' },
  { value: 'advance_received',     label: 'Advance Received' },
  { value: 'pending_verification', label: 'Pending Verification' },
  { value: 'paid',                 label: 'Paid' },
];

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
    setEditData({
      status: order.status,
      paymentStatus: order.paymentStatus || 'unpaid',
      advanceAmount: order.advanceAmount !== undefined ? String(order.advanceAmount) : ''
    });
  };
  const saveEdit = (id) => {
    const isAdv = editData.paymentStatus === 'advance_received';
    const payload = {
      status: editData.status,
      paymentStatus: editData.paymentStatus,
      advanceAmount: isAdv ? Number(editData.advanceAmount) || 0 : 0
    };
    updateOrder(id, payload);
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
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="font-semibold text-gray-900">Rs. {order.total.toLocaleString()}</div>
                  {order.paymentStatus === 'advance_received' && (
                    <div className="text-[11px] font-medium mt-0.5 space-x-1">
                      <span className="text-indigo-700 font-semibold">Adv: Rs. {(order.advanceAmount || 0).toLocaleString()}</span>
                      <span className="text-gray-300">•</span>
                      <span className="text-amber-700 font-bold">Due: Rs. {Math.max(0, order.total - (order.advanceAmount || 0)).toLocaleString()}</span>
                    </div>
                  )}
                </td>

                {/* Payment */}
                <td className="px-4 py-3 align-top">
                  <div className="text-xs font-semibold text-gray-900 capitalize mb-1">
                    {order.paymentMethod?.replace('_', ' ') || 'COD'}
                  </div>
                  {editingId === order.id ? (
                    <div className="space-y-2 min-w-[170px]">
                      <select
                        className="w-full px-2.5 py-1.5 text-xs font-medium text-gray-800 bg-white border border-gray-200 rounded-lg shadow-2xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer transition-all"
                        value={editData.paymentStatus}
                        onChange={e => setEditData(d => ({ ...d, paymentStatus: e.target.value }))}
                      >
                        {PAYMENT_STATUS_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                      {editData.paymentStatus === 'advance_received' && (
                        <div className="p-2.5 bg-slate-50/90 rounded-xl border border-slate-200/90 space-y-2 shadow-2xs">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-slate-600">Advance Paid</span>
                            <span className="font-bold text-amber-700 bg-amber-50 border border-amber-200/60 px-1.5 py-0.5 rounded text-[10px]">
                              Due: Rs. {Math.max(0, order.total - (Number(editData.advanceAmount) || 0)).toLocaleString()}
                            </span>
                          </div>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-xs font-semibold text-slate-400 select-none">
                              Rs.
                            </span>
                            <input
                              type="number"
                              min="0"
                              max={order.total}
                              placeholder="0"
                              value={editData.advanceAmount}
                              onChange={e => setEditData(d => ({ ...d, advanceAmount: e.target.value }))}
                              className="w-full pl-8 pr-2.5 py-1 text-xs font-semibold text-slate-900 bg-white rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none shadow-2xs"
                              autoFocus
                            />
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5 border-t border-slate-200/60">
                            <span>Total: Rs. {order.total.toLocaleString()}</span>
                            <button
                              type="button"
                              onClick={() => setEditData(d => ({ ...d, advanceAmount: String(Math.round(order.total / 2)) }))}
                              className="text-brand-600 hover:text-brand-700 font-semibold hover:underline cursor-pointer"
                              title="Set 50% advance"
                            >
                              50% (Rs. {Math.round(order.total / 2)})
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <span className={`badge text-[10px] uppercase tracking-wide ${PAYMENT_COLOR[order.paymentStatus] || 'bg-gray-100 text-gray-600'} whitespace-nowrap`}>
                        {order.paymentStatus === 'advance_received'
                          ? 'Advance Received'
                          : (order.paymentStatus?.replace('_', ' ') || 'unpaid')}
                      </span>
                      {order.paymentStatus === 'advance_received' && (
                        <div className="mt-1.5 p-2 bg-slate-50/90 rounded-lg border border-slate-100 text-[11px] space-y-1 min-w-[130px]">
                          <div className="flex justify-between items-center text-slate-600">
                            <span className="text-[10px] text-slate-400 font-medium">Adv Paid:</span>
                            <span className="font-semibold text-emerald-600">Rs. {(order.advanceAmount || 0).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-700 pt-1 border-t border-slate-200/50">
                            <span className="text-[10px] text-slate-400 font-medium">Remaining:</span>
                            <span className="font-bold text-amber-700">Rs. {Math.max(0, order.total - (order.advanceAmount || 0)).toLocaleString()}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </td>

                {/* Order Status */}
                <td className="px-4 py-3 align-top">
                  {editingId === order.id ? (
                    <select
                      className="px-2.5 py-1.5 text-xs font-medium text-gray-800 bg-white border border-gray-200 rounded-lg shadow-2xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer w-auto"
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
  const activeSpecs = (product.specifications || []).filter(s => s && s.key && s.value && s.value.trim() !== '');

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-fade-in">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-display text-xl font-bold text-gray-900">Product Details</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="flex gap-4 overflow-x-auto pb-2">
            {images.map((img, i) => (
              <img key={i} src={img} alt={product.name} className="w-28 h-28 shrink-0 rounded-xl object-cover border border-gray-100 shadow-sm" />
            ))}
          </div>
          <div>
            <h4 className="text-xl font-bold text-gray-900">{product.name}</h4>
            <p className="text-brand-600 font-semibold">{product.category}</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-lg font-bold text-gray-900">Rs. {product.price?.toLocaleString()}</span>
              {product.originalPrice && <span className="text-sm text-gray-400 line-through">Rs. {product.originalPrice?.toLocaleString()}</span>}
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

          {/* Specifications Preview */}
          {activeSpecs.length > 0 && (
            <div>
              <div className="text-xs text-gray-400 uppercase font-bold mb-2 flex items-center gap-1.5">
                <Sparkles size={13} className="text-brand-500" />
                Specifications ({activeSpecs.length})
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3 space-y-1.5 text-xs">
                {activeSpecs.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-baseline gap-2 py-1 border-b border-gray-100 last:border-b-0">
                    <span className="font-semibold text-gray-700 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-400 shrink-0"></span>
                      {item.key}:
                    </span>
                    <span className="text-gray-600 text-right">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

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
  const { categories: dbCategories, fetchCategories: fetchModalCategories, addCategory: addModalCategory } = useCategoryStore();
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [creatingCat, setCreatingCat] = useState(false);

  const availableCategoryNames = useMemo(() => {
    const set = new Set();
    dbCategories.forEach(c => { if (c.name) set.add(c.name); });
    if (set.size === 0) {
      ['Clay Art', 'Paintings', 'Islamic Art'].forEach(c => set.add(c));
    }
    if (product && product.category) {
      set.add(product.category);
    }
    return Array.from(set);
  }, [dbCategories, product]);

  const [form, setForm] = useState({
    name: '',
    category: 'Clay Art',
    price: '',
    originalPrice: '',
    description: '',
    featured: false,
    inStock: true,
    active: true
  });
  const [specifications, setSpecifications] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchModalCategories();
      setShowNewCatInput(false);
      setNewCatName('');
    }
  }, [isOpen, fetchModalCategories]);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        category: product.category || availableCategoryNames[0] || 'Clay Art',
        price: product.price || '',
        originalPrice: product.originalPrice || '',
        description: product.description || '',
        featured: !!product.featured,
        inStock: product.inStock !== false,
        active: product.active !== false
      });
      setImages([]);

      // Populate specifications: load all 10 default keys (mapping any existing saved values)
      const existingSpecs = Array.isArray(product.specifications) ? product.specifications : [];
      
      const initialSpecs = DEFAULT_SPEC_KEYS.map(def => {
        const found = existingSpecs.find(
          s => s && s.key && s.key.trim().toLowerCase() === def.key.toLowerCase()
        );
        return {
          key: def.key,
          value: found ? found.value : '',
          placeholder: def.placeholder,
          isDefault: true
        };
      });

      // Also append any custom keys previously saved on this product
      existingSpecs.forEach(s => {
        if (s && s.key) {
          const isDef = DEFAULT_SPEC_KEYS.some(
            def => def.key.toLowerCase() === s.key.trim().toLowerCase()
          );
          if (!isDef) {
            initialSpecs.push({
              key: s.key,
              value: s.value || '',
              placeholder: 'Enter detail value...',
              isDefault: false
            });
          }
        }
      });

      setSpecifications(initialSpecs);
    } else {
      setForm({
        name: '',
        category: availableCategoryNames[0] || 'Clay Art',
        price: '',
        originalPrice: '',
        description: '',
        featured: false,
        inStock: true,
        active: true
      });
      setImages([]);
      // New product: initialize all 10 default keys with empty values
      setSpecifications(
        DEFAULT_SPEC_KEYS.map(def => ({
          key: def.key,
          value: '',
          placeholder: def.placeholder,
          isDefault: true
        }))
      );
    }
  }, [product, isOpen, availableCategoryNames]);

  const handleCreateQuickCategory = async () => {
    if (!newCatName.trim()) return toast.error('Please enter a category name');
    setCreatingCat(true);
    const res = await addModalCategory({ name: newCatName.trim() });
    setCreatingCat(false);
    if (res.ok) {
      toast.success(`Category "${newCatName.trim()}" added!`);
      setForm(f => ({ ...f, category: newCatName.trim() }));
      setNewCatName('');
      setShowNewCatInput(false);
    } else {
      toast.error(res.error || 'Failed to add category');
    }
  };

  if (!isOpen) return null;

  const handleSpecChange = (index, value) => {
    setSpecifications(prev => {
      const next = [...prev];
      next[index] = { ...next[index], value };
      return next;
    });
  };

  const handleCustomKeyChange = (index, key) => {
    setSpecifications(prev => {
      const next = [...prev];
      next[index] = { ...next[index], key };
      return next;
    });
  };

  const addCustomSpec = () => {
    setSpecifications(prev => [
      ...prev,
      { key: '', value: '', placeholder: 'Enter detail value...', isDefault: false }
    ]);
  };

  const removeCustomSpec = (index) => {
    setSpecifications(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!product && images.length === 0) return toast.error('Please select at least 1 image');
    if (images.length > 5) return toast.error('Maximum 5 images allowed');
    
    setLoading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));

    // Filter only filled specifications (non-empty value and key)
    const cleanSpecs = specifications
      .filter(s => s && s.key && s.key.trim() !== '' && s.value && s.value.trim() !== '')
      .map(s => ({ key: s.key.trim(), value: s.value.trim() }));
    
    fd.append('specifications', JSON.stringify(cleanSpecs));
    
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

  const filledCount = specifications.filter(s => s && s.value && s.value.trim() !== '').length;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-slide-up">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-display text-xl font-bold text-gray-900">{product ? 'Edit Product' : 'Add New Product'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* Basic Info */}
          <div>
            <label className="label">Product Name</label>
            <input required className="input" placeholder="e.g. Handmade Ceramic Bowl" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium text-gray-700">Category</label>
                <button
                  type="button"
                  onClick={() => setShowNewCatInput(v => !v)}
                  className="text-xs text-brand-600 hover:text-brand-700 font-semibold hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <Plus size={12} /> {showNewCatInput ? 'Existing' : 'New'}
                </button>
              </div>

              {showNewCatInput ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    placeholder="New category…"
                    value={newCatName}
                    onChange={e => setNewCatName(e.target.value)}
                    className="input py-2 text-xs"
                    autoFocus
                  />
                  <button
                    type="button"
                    disabled={creatingCat}
                    onClick={handleCreateQuickCategory}
                    className="px-2.5 py-2 bg-brand-500 text-white rounded-xl text-xs font-semibold hover:bg-brand-600 shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {creatingCat ? '…' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewCatInput(false)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 shrink-0 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <select className="input cursor-pointer" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  {availableCategoryNames.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              )}
            </div>
            <div>
              <label className="label">Price (Rs.)</label>
              <input required type="number" className="input" placeholder="e.g. 1500" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
            </div>
            <div>
              <label className="label">Original Price (Rs.)</label>
              <input type="number" placeholder="Optional (for discount)" className="input" value={form.originalPrice} onChange={e => setForm({...form, originalPrice: e.target.value})} />
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea className="input h-20 resize-none" placeholder="Brief description of the artwork..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
          </div>

          {/* Key Specifications (Key-Value) */}
          <div className="border border-gray-200/80 rounded-2xl p-4 bg-gray-50/60">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 pb-2.5 border-b border-gray-200/60">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-brand-500" />
                  <span className="text-sm font-bold text-gray-900">Key Specifications & Details</span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-600 border border-brand-100">
                    {filledCount} / {specifications.length} filled
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Fill details as needed. Empty fields will automatically stay hidden on the store.
                </p>
              </div>
              <button
                type="button"
                onClick={addCustomSpec}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 bg-white hover:bg-brand-50 border border-brand-200 px-3 py-1.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={14} /> Add Custom Key
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {specifications.map((spec, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white p-2.5 rounded-xl border border-gray-200/80 shadow-2xs hover:border-brand-200 transition-colors">
                  {spec.isDefault ? (
                    <div className="sm:w-44 shrink-0 font-semibold text-xs text-gray-700 flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${spec.value?.trim() ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                      <span className="truncate" title={spec.key}>{spec.key}</span>
                    </div>
                  ) : (
                    <div className="sm:w-44 shrink-0 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-400 shrink-0"></span>
                      <input
                        type="text"
                        placeholder="Custom Key name"
                        value={spec.key}
                        onChange={e => handleCustomKeyChange(idx, e.target.value)}
                        className="w-full text-xs font-semibold px-2.5 py-1.5 border border-gray-200 rounded-lg focus:outline-none focus:border-brand-400"
                      />
                    </div>
                  )}
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={spec.placeholder || 'Enter value (leave blank to hide)...'}
                      value={spec.value}
                      onChange={e => handleSpecChange(idx, e.target.value)}
                      className="flex-1 text-xs px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-none focus:border-brand-400 bg-gray-50/30 focus:bg-white"
                    />
                    {!spec.isDefault && (
                      <button
                        type="button"
                        onClick={() => removeCustomSpec(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete custom detail"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Product Images */}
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

          {/* Options */}
          <div className="flex flex-wrap gap-x-6 gap-y-3 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={e => setForm({...form, featured: e.target.checked})} className="w-4 h-4 accent-brand-500" />
              <span className="text-sm font-medium text-gray-700">Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.inStock} onChange={e => setForm({...form, inStock: e.target.checked})} className="w-4 h-4 accent-brand-500" />
              <span className="text-sm font-medium text-gray-700">In Stock</span>
            </label>
          </div>

          <div className="pt-3 flex gap-3">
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
  const { categories, fetchCategories } = useCategoryStore();

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const total = orders?.reduce((s, o) => s + (o.total || 0), 0) || 0;
  const delivered = orders?.filter(o => o.status === 'delivered').length || 0;
  const pending = orders?.filter(o => o.status === 'pending').length || 0;
  
  // 1. Initialize ALL registered categories from category store (so all 5+ categories appear)
  const catSales = {};
  categories?.forEach(c => {
    const catName = typeof c === 'string' ? c : c.name;
    if (catName && catName !== 'All') {
      catSales[catName] = 0;
    }
  });

  // 2. Also ensure any category present on existing products is included
  products?.forEach(p => {
    if (p.category && catSales[p.category] === undefined) {
      catSales[p.category] = 0;
    }
  });

  // 3. Count products per category for additional context
  const catProductCounts = {};
  products?.forEach(p => {
    if (p.category) {
      catProductCounts[p.category] = (catProductCounts[p.category] || 0) + 1;
    }
  });

  // 4. Calculate total sold items from order history
  orders?.forEach(o => {
    (o.items || []).forEach(item => {
      const matchedProd = products?.find(p => (
        (p._id && String(p._id) === String(item.id)) ||
        (p.id && String(p.id) === String(item.id)) ||
        (p.name && p.name.toLowerCase() === item.name?.toLowerCase())
      ));

      const catName = matchedProd?.category || item.category;
      if (catName) {
        if (catSales[catName] === undefined) {
          catSales[catName] = 0;
        }
        catSales[catName] += (Number(item.qty) || 1);
      }
    });
  });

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

      {/* ── 2-Column Grid: Left (Sales by Category) & Right (Recent Orders) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Column: Sales by Category */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">Sales by Category</h3>
              <p className="text-xs text-gray-400 mt-0.5">Showing performance across all {Object.keys(catSales).length} store categories</p>
            </div>
            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
              {Object.keys(catSales).length} Categories
            </span>
          </div>

          <div className="space-y-4">
            {Object.entries(catSales).map(([cat, qty]) => {
              const productCount = catProductCounts[cat] || 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800">{cat}</span>
                      <span className="text-[11px] text-gray-400 font-normal">
                        ({productCount} {productCount === 1 ? 'product' : 'products'})
                      </span>
                    </div>
                    <span className={`text-xs font-semibold ${qty > 0 ? 'text-brand-600' : 'text-gray-400'}`}>
                      {qty} sold
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full transition-all duration-700"
                      style={{ width: `${(qty / maxSales) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Recent Orders */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Orders</h3>

          <div className="space-y-3">
            {orders.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">No recent orders found</p>
            ) : (
              orders.slice(0, 5).map(o => (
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
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Categories Tab ───────────────────────────────────────────────────────────
function CategoriesTab({ products = [] }) {
  const { categories, fetchCategories, addCategory, deleteCategory } = useCategoryStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Category name is required');
    setSubmitting(true);
    const res = await addCategory({
      name: form.name.trim(),
      description: form.description.trim()
    });
    setSubmitting(false);
    if (res.ok) {
      toast.success(`Category "${form.name.trim()}" created!`);
      setForm({ name: '', description: '' });
      setShowAddForm(false);
    } else {
      toast.error(res.error || 'Failed to create category');
    }
  };

  const handleDelete = async (cat) => {
    const prodCount = products.filter(
      p => p.category?.toLowerCase() === cat.name.toLowerCase()
    ).length;
    let msg = `Are you sure you want to delete category "${cat.name}"?`;
    if (prodCount > 0) {
      msg += ` Note: ${prodCount} product(s) are currently under this category.`;
    }
    if (!window.confirm(msg)) return;

    const res = await deleteCategory(cat._id || cat.id);
    if (res.ok) {
      toast.success(`Category "${cat.name}" deleted`);
    } else {
      toast.error(res.error || 'Failed to delete category');
    }
  };

  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-48 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9 py-2.5 text-sm"
            placeholder="Search categories…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <button
          onClick={() => setShowAddForm(v => !v)}
          className="btn-primary py-2.5 px-4 text-sm cursor-pointer"
        >
          <Plus size={16} />
          <span>{showAddForm ? 'Cancel' : 'Add New Category'}</span>
        </button>
      </div>

      {/* Add Category Form (Collapsible card) */}
      {showAddForm && (
        <form onSubmit={handleAddCategory} className="card p-6 bg-brand-50/20 border border-brand-200/60 shadow-sm animate-slide-up space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-500 text-white flex items-center justify-center">
                <FolderPlus size={16} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Create New Category</h3>
                <p className="text-xs text-gray-500">Categories will appear dynamically across shop filters and product creation</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Category Name *</label>
              <input
                required
                className="input"
                placeholder="e.g. Resin Art, Wooden Crafts, Calligraphy…"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                autoFocus
              />
            </div>
            <div>
              <label className="label">Description (Optional)</label>
              <input
                className="input"
                placeholder="Brief summary or material note…"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="btn-ghost text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary text-sm px-5 py-2 cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <Check size={14} /> Save Category
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Categories Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCategories.map(cat => {
          const count = products.filter(
            p => p.category?.toLowerCase() === cat.name?.toLowerCase()
          ).length;
          return (
            <div key={cat._id || cat.id} className="card p-5 hover:shadow-md transition-shadow flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600">
                      <Layers size={18} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 leading-tight">{cat.name}</h4>
                      <span className="text-[11px] font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full inline-block mt-0.5">
                        {count} {count === 1 ? 'Product' : 'Products'}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(cat)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete category"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {cat.description ? (
                  <p className="text-xs text-gray-500 mt-2 line-clamp-2">{cat.description}</p>
                ) : (
                  <p className="text-xs text-gray-400 italic mt-2">No description provided</p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                <span>Created {cat.createdAt ? new Date(cat.createdAt).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Default'}</span>
                <Link
                  to={`/shop?cat=${encodeURIComponent(cat.name)}`}
                  target="_blank"
                  className="text-brand-600 hover:underline font-medium inline-flex items-center gap-1"
                >
                  View in Shop <Eye size={12} />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {filteredCategories.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <Layers size={48} className="text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-700">No categories found</h3>
          <p className="text-xs text-gray-400 mt-1">Try another search or click "Add New Category" above.</p>
        </div>
      )}
    </div>
  );
}

// ── Main Admin Page ───────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: 'dashboard',  label: 'Dashboard',   icon: <LayoutDashboard size={18} /> },
  { id: 'orders',     label: 'Orders',      icon: <ShoppingBag size={18} /> },
  { id: 'products',   label: 'Products',    icon: <Package size={18} /> },
  { id: 'categories', label: 'Categories',  icon: <Layers size={18} /> },
  { id: 'analytics',  label: 'Analytics',   icon: <BarChart3 size={18} /> },
  { id: 'users',      label: 'Users',       icon: <Users size={18} /> },
  { id: 'settings',   label: 'Settings',    icon: <Settings size={18} /> },
];

export default function AdminPage() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const activeTab = tab || 'dashboard';

  const user    = useAuthStore(s => s.user);
  const isAdmin = useAuthStore(s => s.isAdmin);
  const { orders, fetchOrders, loading: ordersLoading } = useOrderStore();
  const { products, fetchProducts, addProduct, updateProduct, deleteProduct, loading: productsLoading } = useProductStore();
  const { fetchCategories } = useCategoryStore();
  
  const [showProductModal, setShowProductModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      fetchOrders();
      fetchProducts();
      fetchCategories();
    }
  }, [isAdmin, fetchOrders, fetchProducts, fetchCategories]);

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
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`w-56 bg-white border-r border-gray-100 fixed top-0 bottom-0 left-0 flex flex-col py-4 z-40 shadow-sm transition-transform duration-200 md:translate-x-0 ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div className="px-4 mb-5 flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <img src={logo} alt="Logo" className="w-8 h-8 rounded-full object-cover shadow-2xs" />
            <div>
              <div className="text-[10px] font-bold text-brand-600 uppercase tracking-wider leading-none mb-0.5">Admin Panel</div>
              <div className="text-xs font-bold text-gray-800 leading-none">palettaria.com</div>
            </div>
          </div>
          {/* Mobile close button */}
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden p-1 text-gray-400 hover:text-gray-600 rounded-lg cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 px-2 space-y-1">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => {
                navigate(`/admin/${item.id}`);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-brand-50 text-brand-700 font-semibold shadow-2xs'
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

      {/* Mobile Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/40 z-30 md:hidden backdrop-blur-2xs animate-in fade-in duration-150"
        />
      )}

      {/* Main Area with Admin Navbar Header */}
      <div className="flex-1 md:ml-56 flex flex-col min-h-screen">
        <AdminNavbar
          activeTab={activeTab}
          onToggleMobileMenu={() => setIsMobileMenuOpen(prev => !prev)}
          isMobileMenuOpen={isMobileMenuOpen}
        />

        <main className="flex-1 p-4 md:p-8">
          {/* Mobile quick tab pills */}
          <div className="flex gap-2 mb-6 overflow-x-auto md:hidden pb-2 no-scrollbar">
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => navigate(`/admin/${item.id}`)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === item.id ? 'bg-brand-500 text-white font-semibold' : 'bg-white text-gray-600 border border-gray-200'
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

        {activeTab === 'categories' && (
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">Category Management</h1>
            <CategoriesTab products={products} />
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
            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold text-gray-900">User Management</h1>
              <p className="text-xs text-gray-400 mt-1">Manage registered users, inspect customer order records, and control administrator roles.</p>
            </div>
            <UsersTab />
          </div>
        )}

        {activeTab === 'settings' && (
          <div>
            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold text-gray-900">Admin & Store Settings</h1>
              <p className="text-xs text-gray-400 mt-1">Configure brand identity, shipping policies, receiving accounts, and administrator credentials.</p>
            </div>
            <SettingsTab />
          </div>
        )}
        </main>
      </div>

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
