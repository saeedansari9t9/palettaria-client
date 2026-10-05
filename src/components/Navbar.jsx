import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Search, User, Heart, ChevronDown, Truck } from 'lucide-react';
import { useCartStore, useAuthStore, useProductStore } from '../store';
import CartDrawer from './CartDrawer';
import logo from '../assets/logo.png';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const { items } = useCartStore();
  const user   = useAuthStore(s => s.user);
  const isAdmin = useAuthStore(s => s.isAdmin);
  const logout  = useAuthStore(s => s.logout);
  const { products, fetchProducts } = useProductStore();
  
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const cartCount = items.reduce((s, i) => s + i.qty, 0);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (searchQ.trim().length >= 3) {
      const q = searchQ.toLowerCase();
      const filtered = products.filter(p => 
        p.active !== false && 
        (p.name.toLowerCase().includes(q) || p.tags?.some(t => t.toLowerCase().includes(q)))
      ).slice(0, 5);
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQ, products]);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => { setOpen(false); }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQ.trim())}`);
      setSearchOpen(false);
      setShowSuggestions(false);
      setSearchQ('');
    }
  };

  const handleSuggestionClick = (id) => {
    navigate(`/product/${id}`);
    setSearchOpen(false);
    setShowSuggestions(false);
    setSearchQ('');
  };

  const navLinks = [
    { label: 'Home',      to: '/' },
    { label: 'Shop',      to: '/shop' },
    { label: 'About',     to: '/about' },
    { label: 'Contact',   to: '/contact' },
  ];

  return (
    <>
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'glassmorphism shadow-soft' : 'bg-white'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <img src={logo} alt="Palettaria Logo" className="w-10 h-10 rounded-full object-cover shadow-brand" />
              <span className="font-display text-xl font-bold gradient-text">Palettaria</span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map(l => {
                const isActive = location.pathname === l.to;
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={`px-1 py-2 font-medium text-sm transition-all duration-200 ${
                      isActive 
                        ? 'text-brand-600 font-semibold'
                        : 'text-gray-600 hover:text-brand-600'
                    }`}
                  >
                    {l.label}
                  </Link>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <form onSubmit={handleSearch} className="hidden md:flex items-center relative mr-2">
                <input
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  onFocus={() => { if(suggestions.length > 0) setShowSuggestions(true); }}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  placeholder="Search products…"
                  className="w-48 lg:w-64 pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all"
                />
                <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-600">
                  <Search size={18} />
                </button>
                
                {/* Desktop Suggestions */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden z-50">
                    {suggestions.map(p => (
                      <div 
                        key={p._id || p.id}
                        onClick={() => handleSuggestionClick(p._id || p.id)}
                        className="flex items-center gap-3 p-3 hover:bg-brand-50 cursor-pointer transition-colors border-b border-gray-50 last:border-0"
                      >
                        <img src={p.images?.[0] || p.image} alt={p.name} className="w-10 h-10 object-cover rounded-md" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                          <p className="text-xs text-brand-600 font-semibold">${p.price?.toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                    <div 
                      onClick={(e) => handleSearch(e)}
                      className="p-3 text-center text-sm font-semibold text-brand-600 hover:bg-brand-50 cursor-pointer transition-colors border-t border-gray-100"
                    >
                      View All Results
                    </div>
                  </div>
                )}
              </form>

              <button
                onClick={() => setSearchOpen(v => !v)}
                className="md:hidden p-2 rounded-lg text-gray-600 hover:text-brand-600 hover:bg-brand-50 transition-all"
                aria-label="Search"
              >
                <Search size={20} />
              </button>

              {user && (
                <Link to="/orders" className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-700 hover:text-brand-600 hover:bg-brand-50 transition-all mr-1">
                  <Truck size={16} />
                  Track Order
                </Link>
              )}

              {user ? (
                <div className="relative group hidden md:block">
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-700 hover:text-brand-600 hover:bg-brand-50 transition-all">
                    <User size={16} />
                    {user.name}
                    <ChevronDown size={14} />
                  </button>
                  <div className="absolute right-0 mt-1 w-48 card py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 shadow-lg">
                    <Link to="/orders" className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-50">My Orders</Link>
                    {isAdmin && (
                      <Link to="/admin" className="block px-4 py-2 text-sm text-brand-600 font-medium hover:bg-brand-50">Admin Panel</Link>
                    )}
                    <button onClick={logout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Logout</button>
                  </div>
                </div>
              ) : (
                <Link to="/login" className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-700 hover:text-brand-600 hover:bg-brand-50 transition-all">
                  <User size={16} />
                  Login / Signup
                </Link>
              )}

              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2 rounded-lg text-gray-600 hover:text-brand-600 hover:bg-brand-50 transition-all"
                aria-label="Cart"
              >
                <ShoppingBag size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-bounce">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setOpen(v => !v)}
                className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
                aria-label="Menu"
              >
                {open ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <div className="border-t border-gray-100 bg-white/95 backdrop-blur-sm px-4 py-3 animate-slide-up">
            <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-2">
              <input
                autoFocus
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                onFocus={() => { if(suggestions.length > 0) setShowSuggestions(true); }}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder="Search products…"
                className="input flex-1"
              />
              <button type="submit" className="btn-primary px-5 py-2.5 text-sm">Search</button>
            </form>
            
            {/* Mobile Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="max-w-xl mx-auto mt-2 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden z-50">
                {suggestions.map(p => (
                  <div 
                    key={p._id || p.id}
                    onClick={() => handleSuggestionClick(p._id || p.id)}
                    className="flex items-center gap-3 p-3 hover:bg-brand-50 cursor-pointer transition-colors border-b border-gray-50 last:border-0"
                  >
                    <img src={p.images?.[0] || p.image} alt={p.name} className="w-12 h-12 object-cover rounded-md" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                      <p className="text-sm text-brand-600 font-semibold">${p.price?.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
                <div 
                  onClick={(e) => handleSearch(e)}
                  className="p-3 text-center text-sm font-semibold text-brand-600 hover:bg-brand-50 cursor-pointer transition-colors border-t border-gray-100"
                >
                  View All Results
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden border-t border-gray-100 bg-white/95 backdrop-blur-sm animate-slide-up">
            <div className="px-4 py-3 space-y-1">
              {navLinks.map(l => (
                <Link
                  key={l.to}
                  to={l.to}
                  className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-brand-50 hover:text-brand-600 font-medium transition-all"
                >
                  {l.label}
                </Link>
              ))}
              {user ? (
                <>
                  <Link to="/orders" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-brand-50 font-medium">My Orders</Link>
                  {isAdmin && (
                    <Link to="/admin" className="block px-4 py-3 rounded-lg text-brand-600 font-semibold">Admin Panel</Link>
                  )}
                  <button onClick={logout} className="block w-full text-left px-4 py-3 rounded-lg text-red-600 font-medium">Logout</button>
                </>
              ) : (
                <Link to="/login" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-brand-50 font-medium">Login / Register</Link>
              )}
            </div>
          </div>
        )}
      </nav>
      
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
