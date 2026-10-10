import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore, useOrderStore } from '../../store';
import {
  Search, Bell, ExternalLink, ChevronDown, LogOut,
  Settings, Shield, ShoppingBag, Store, Menu, X,
  CheckCircle2, Clock, User
} from 'lucide-react';
import logo from '../../assets/logo.png';

const TAB_TITLES = {
  dashboard: 'Dashboard Overview',
  orders: 'Order Management',
  products: 'Products Catalog',
  categories: 'Categories',
  analytics: 'Store Analytics',
  users: 'User Accounts',
  settings: 'Store & Admin Settings',
};

export default function AdminNavbar({ activeTab, onToggleMobileMenu, isMobileMenuOpen }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { orders } = useOrderStore();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const pendingOrders = orders.filter(o => o.status === 'pending');

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!navSearch.trim()) return;
    // Quick navigate to products or orders depending on search query
    if (navSearch.toLowerCase().startsWith('pal-') || !isNaN(navSearch)) {
      navigate('/admin/orders');
    } else {
      navigate('/admin/products');
    }
  };

  const initials = (user?.name || 'Admin')
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-gray-100 px-4 md:px-8 flex items-center justify-between transition-all">
      {/* ── Left Section: Breadcrumb & Title ─────────────────────────── */}
      <div className="flex items-center gap-3">
        {/* Mobile Menu Toggle Button */}
        <button
          onClick={onToggleMobileMenu}
          className="p-2 -ml-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 md:hidden transition-colors cursor-pointer"
          title="Toggle Navigation Menu"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Mobile Logo Branding */}
        <div className="flex items-center gap-2 md:hidden">
          <img src={logo} alt="Palettaria" className="w-7 h-7 rounded-full object-cover" />
          <span className="font-bold text-xs text-gray-900">Admin</span>
        </div>

        {/* Desktop Breadcrumb */}
        <div className="hidden md:flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
            <span className="hover:text-gray-600 transition-colors">Admin</span>
            <span>/</span>
            <span className="text-brand-600 font-semibold capitalize">
              {activeTab || 'Dashboard'}
            </span>
          </div>

          <div className="h-4 w-px bg-gray-200 mx-1"></div>

          {/* Live Store status pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/50 text-[11px] font-semibold text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Store Live
          </div>
        </div>
      </div>

      {/* ── Center Section: Global Quick Search ───────────────────────── */}
      <div className="hidden lg:flex flex-1 max-w-md mx-6">
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Quick search orders, products, customers..."
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            className="w-full pl-9 pr-14 py-1.5 text-xs bg-gray-50/80 hover:bg-gray-50 border border-gray-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all placeholder:text-gray-400"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-gray-400 bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded">
            ↵
          </kbd>
        </form>
      </div>

      {/* ── Right Section: Store Link, Alerts & Profile ──────────────── */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* View Live Store Button */}
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-brand-600 bg-gray-50 hover:bg-brand-50/50 border border-gray-200/80 rounded-xl transition-all cursor-pointer"
          title="Open website storefront in new tab"
        >
          <Store size={14} className="text-gray-500" />
          <span>View Store</span>
          <ExternalLink size={12} className="text-gray-400 ml-0.5" />
        </Link>

        {/* Notifications / Pending Orders Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotificationsOpen(prev => !prev)}
            className={`p-2 rounded-xl border transition-all cursor-pointer relative ${
              isNotificationsOpen
                ? 'bg-brand-50 border-brand-200 text-brand-600'
                : 'bg-gray-50/80 border-gray-200/80 text-gray-600 hover:bg-gray-100'
            }`}
            title="Pending order notifications"
          >
            <Bell size={17} />
            {pendingOrders.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                {pendingOrders.length}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Popup */}
          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 animate-in fade-in zoom-in-95 duration-150 z-50">
              <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                <span className="font-bold text-xs text-gray-900">Notifications</span>
                <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/50">
                  {pendingOrders.length} Pending
                </span>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-gray-50">
                {pendingOrders.length === 0 ? (
                  <div className="py-6 text-center text-xs text-gray-400">
                    <CheckCircle2 size={24} className="text-emerald-500 mx-auto mb-1.5" />
                    All orders are up to date!
                  </div>
                ) : (
                  pendingOrders.slice(0, 4).map(ord => (
                    <div
                      key={ord.id}
                      onClick={() => {
                        setIsNotificationsOpen(false);
                        navigate('/admin/orders');
                      }}
                      className="p-3 hover:bg-gray-50/80 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-brand-600">{ord.id}</span>
                        <span className="font-semibold text-gray-900">Rs. {Number(ord.total).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-gray-500">
                        <span>{ord.customer}</span>
                        <span className="text-amber-600 font-medium capitalize">Pending</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-2 border-t border-gray-100 text-center">
                <button
                  onClick={() => {
                    setIsNotificationsOpen(false);
                    navigate('/admin/orders');
                  }}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 w-full py-1 cursor-pointer"
                >
                  View All Orders →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(prev => !prev)}
            className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-xl border border-gray-200/80 hover:border-gray-300 bg-gray-50/50 hover:bg-white transition-all cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-pink-500 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
              {initials}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-gray-800 leading-tight flex items-center gap-1.5">
                {user?.name || 'Admin'}
                <span className="text-[9px] uppercase font-bold bg-purple-50 text-purple-700 px-1.5 py-0.2 rounded border border-purple-200/50">
                  Admin
                </span>
              </div>
              <div className="text-[10px] text-gray-400 leading-none mt-0.5 truncate max-w-[110px]">
                {user?.email || 'admin'}
              </div>
            </div>
            <ChevronDown size={14} className="text-gray-400 ml-0.5" />
          </button>

          {/* Profile Dropdown Menu */}
          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 animate-in fade-in zoom-in-95 duration-150 z-50">
              <div className="px-4 py-2.5 border-b border-gray-100">
                <div className="text-xs font-bold text-gray-900">{user?.name}</div>
                <div className="text-[11px] text-gray-400 truncate">{user?.email}</div>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate('/admin/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors text-left cursor-pointer"
                >
                  <Settings size={15} className="text-gray-400" />
                  Store & Admin Settings
                </button>

                <Link
                  to="/"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                >
                  <Store size={15} className="text-gray-400" />
                  Back to Customer Store
                </Link>
              </div>

              <div className="pt-1 border-t border-gray-100">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors text-left font-medium cursor-pointer"
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
