import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw, X, Palette } from 'lucide-react';
import { useProductStore, useCategoryStore } from '../store';
import ProductCard from '../components/ProductCard';
import ShopFilters from '../components/ShopFilters';
import shopBg from '../assets/shop1.png';

const SORT_OPTIONS = [
  { value: 'featured',   label: 'Featured' },
  { value: 'price_asc',  label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'rating',     label: 'Top Rated' },
  { value: 'newest',     label: 'Newest First' },
];

export default function ShopPage() {
  const { products: storeProducts, fetchProducts } = useProductStore();
  const { categories: dbCategories, fetchCategories } = useCategoryStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sort, setSort] = useState('featured');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filter states
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  // Sync category from URL param on load or URL changes
  useEffect(() => {
    const cat = searchParams.get('cat');
    if (cat && cat !== 'All') {
      setSelectedCategories([cat]);
    } else if (cat === 'All') {
      setSelectedCategories([]);
    }
  }, [searchParams]);

  const searchQ = searchParams.get('q') || '';
  const badgeFilter = searchParams.get('badge') || '';

  // Extract metrics & dynamic bounds
  const { availableCategories, categoryCounts, inStockCount, onSaleCount, priceBounds } = useMemo(() => {
    const activeProducts = storeProducts.filter(p => p.active !== false);

    const catSet = new Set();
    dbCategories.forEach(c => { if (c.name) catSet.add(c.name); });
    activeProducts.forEach(p => { if (p.category) catSet.add(p.category); });
    if (catSet.size === 0) {
      ['Clay Art', 'Paintings', 'Islamic Art'].forEach(c => catSet.add(c));
    }
    const availCats = Array.from(catSet);

    const counts = {};
    availCats.forEach(c => { counts[c] = 0; });
    activeProducts.forEach(p => {
      if (p.category) counts[p.category] = (counts[p.category] || 0) + 1;
    });

    const inStock = activeProducts.filter(p => p.inStock !== false).length;
    const onSale = activeProducts.filter(p => p.originalPrice && p.originalPrice > p.price).length;

    let min = 0;
    let max = 10000;
    if (activeProducts.length > 0) {
      const prices = activeProducts.map(p => p.price || 0);
      min = Math.floor(Math.min(...prices));
      max = Math.ceil(Math.max(...prices));
    }

    return {
      availableCategories: availCats,
      categoryCounts: counts,
      inStockCount: inStock,
      onSaleCount: onSale,
      priceBounds: { min, max }
    };
  }, [storeProducts]);

  // Handlers
  const handleToggleCategory = (cat) => {
    setSelectedCategories(prev => {
      const next = prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat];
      const p = new URLSearchParams(searchParams);
      if (next.length === 1) p.set('cat', next[0]);
      else p.delete('cat');
      setSearchParams(p, { replace: true });
      return next;
    });
  };

  const handleSelectAllCategories = () => {
    setSelectedCategories([]);
    const p = new URLSearchParams(searchParams);
    p.delete('cat');
    setSearchParams(p, { replace: true });
  };

  const handlePriceChange = (min, max) => {
    setMinPrice(min);
    setMaxPrice(max);
  };

  const handleResetAll = () => {
    setSelectedCategories([]);
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setOnSaleOnly(false);
    setMinRating(0);
    const p = new URLSearchParams(searchParams);
    p.delete('cat');
    p.delete('q');
    p.delete('badge');
    setSearchParams(p, { replace: true });
  };

  // Filtered & Sorted Products
  const products = useMemo(() => {
    let list = storeProducts.filter(p => p.active !== false);

    // Categories
    if (selectedCategories.length > 0) {
      list = list.filter(p => selectedCategories.includes(p.category));
    }

    // Search query
    if (searchQ) {
      const q = searchQ.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.tags?.some(t => t.toLowerCase().includes(q))
      );
    }

    // Badge filter
    if (badgeFilter) {
      list = list.filter(p => p.badge === badgeFilter);
    }

    // Price
    if (minPrice !== '') {
      list = list.filter(p => (p.price || 0) >= Number(minPrice));
    }
    if (maxPrice !== '') {
      list = list.filter(p => (p.price || 0) <= Number(maxPrice));
    }

    // In Stock
    if (inStockOnly) {
      list = list.filter(p => p.inStock !== false);
    }

    // On Sale
    if (onSaleOnly) {
      list = list.filter(p => p.originalPrice && p.originalPrice > p.price);
    }

    // Rating
    if (minRating > 0) {
      list = list.filter(p => (p.rating || 5) >= minRating);
    }

    // Sorting
    if (sort === 'price_asc')  list.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating')     list.sort((a, b) => (b.rating || 5) - (a.rating || 5));
    else if (sort === 'newest')     list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    return list;
  }, [storeProducts, selectedCategories, searchQ, badgeFilter, minPrice, maxPrice, inStockOnly, onSaleOnly, minRating, sort]);

  // Active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategories.length > 0) count += selectedCategories.length;
    if (minPrice !== '' || maxPrice !== '') count += 1;
    if (inStockOnly) count += 1;
    if (onSaleOnly) count += 1;
    if (minRating > 0) count += 1;
    if (searchQ) count += 1;
    return count;
  }, [selectedCategories, minPrice, maxPrice, inStockOnly, onSaleOnly, minRating, searchQ]);

  return (
    <div className="min-h-screen bg-gray-50/60 pt-20">
      {/* Hero Header */}
      <div 
        className="relative py-24 md:py-32 text-center text-white bg-cover bg-center bg-no-repeat overflow-hidden"
        style={{ backgroundImage: `url(${shopBg})` }}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" />
        
        <div className="relative z-10 max-w-2xl mx-auto px-4">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-3 tracking-tight">Our Collection</h1>
          <p className="text-white/85 text-sm md:text-base font-light">
            Handmade with love & devotion — {storeProducts.length} unique pieces
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block w-72 shrink-0 sticky top-24 self-start">
            <ShopFilters
              availableCategories={availableCategories}
              categoryCounts={categoryCounts}
              selectedCategories={selectedCategories}
              onToggleCategory={handleToggleCategory}
              onSelectAllCategories={handleSelectAllCategories}
              priceBounds={priceBounds}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onPriceChange={handlePriceChange}
              inStockOnly={inStockOnly}
              onToggleInStock={() => setInStockOnly(v => !v)}
              inStockCount={inStockCount}
              onSaleOnly={onSaleOnly}
              onToggleOnSale={() => setOnSaleOnly(v => !v)}
              onSaleCount={onSaleCount}
              minRating={minRating}
              onRatingChange={setMinRating}
              onResetAll={handleResetAll}
              activeFilterCount={activeFilterCount}
            />
          </aside>

          {/* Mobile Drawer */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div
                className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
                onClick={() => setSidebarOpen(false)}
              />
              <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-2xl z-10 overflow-y-auto p-4">
                <ShopFilters
                  availableCategories={availableCategories}
                  categoryCounts={categoryCounts}
                  selectedCategories={selectedCategories}
                  onToggleCategory={handleToggleCategory}
                  onSelectAllCategories={handleSelectAllCategories}
                  priceBounds={priceBounds}
                  minPrice={minPrice}
                  maxPrice={maxPrice}
                  onPriceChange={handlePriceChange}
                  inStockOnly={inStockOnly}
                  onToggleInStock={() => setInStockOnly(v => !v)}
                  inStockCount={inStockCount}
                  onSaleOnly={onSaleOnly}
                  onToggleOnSale={() => setOnSaleOnly(v => !v)}
                  onSaleCount={onSaleCount}
                  minRating={minRating}
                  onRatingChange={setMinRating}
                  onResetAll={handleResetAll}
                  activeFilterCount={activeFilterCount}
                  isMobile={true}
                  onCloseMobile={() => setSidebarOpen(false)}
                />
              </div>
            </div>
          )}

          {/* Main Products Content */}
          <main className="flex-1 min-w-0 w-full">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-200/70">
              <div className="flex items-center gap-3">
                {/* Mobile Filter Button */}
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 bg-white rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 shadow-2xs cursor-pointer"
                >
                  <SlidersHorizontal size={14} className="text-brand-600" />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <p className="text-sm font-medium text-gray-500">
                  <span className="font-bold text-gray-900">{products.length}</span> product{products.length !== 1 ? 's' : ''} found
                </p>
              </div>

              {/* Sort Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 font-medium hidden sm:inline">Sort:</span>
                <select
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                  className="px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-xl shadow-2xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                >
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>

            {/* Active Filters Pills */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-6 p-2.5 bg-white rounded-xl border border-gray-100 shadow-2xs">
                <span className="text-xs font-semibold text-gray-400 mr-1">Active:</span>

                {searchQ && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-brand-50 text-brand-700 border border-brand-200/60 rounded-full text-xs font-medium">
                    Search: "{searchQ}"
                    <button
                      onClick={() => { const p = new URLSearchParams(searchParams); p.delete('q'); setSearchParams(p); }}
                      className="hover:text-brand-900 cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}

                {selectedCategories.map(cat => (
                  <span key={cat} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-brand-50 text-brand-700 border border-brand-200/60 rounded-full text-xs font-medium">
                    {cat}
                    <button onClick={() => handleToggleCategory(cat)} className="hover:text-brand-900 cursor-pointer">
                      <X size={12} />
                    </button>
                  </span>
                ))}

                {(minPrice !== '' || maxPrice !== '') && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-700 border border-slate-200/60 rounded-full text-xs font-medium">
                    Rs. {minPrice !== '' ? Number(minPrice).toLocaleString() : priceBounds.min} – Rs. {maxPrice !== '' ? Number(maxPrice).toLocaleString() : priceBounds.max}
                    <button onClick={() => handlePriceChange('', '')} className="hover:text-slate-900 cursor-pointer">
                      <X size={12} />
                    </button>
                  </span>
                )}

                {inStockOnly && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200/60 rounded-full text-xs font-medium">
                    In Stock
                    <button onClick={() => setInStockOnly(false)} className="hover:text-emerald-900 cursor-pointer">
                      <X size={12} />
                    </button>
                  </span>
                )}

                {onSaleOnly && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200/60 rounded-full text-xs font-medium">
                    On Sale
                    <button onClick={() => setOnSaleOnly(false)} className="hover:text-amber-900 cursor-pointer">
                      <X size={12} />
                    </button>
                  </span>
                )}

                {minRating > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200/60 rounded-full text-xs font-medium">
                    {minRating}★ & above
                    <button onClick={() => setMinRating(0)} className="hover:text-amber-900 cursor-pointer">
                      <X size={12} />
                    </button>
                  </span>
                )}

                <button
                  onClick={handleResetAll}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline ml-auto cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Product Grid */}
            {products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map(p => <ProductCard key={p._id || p.id} product={p} />)}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 p-8 shadow-xs">
                <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-500 mx-auto flex items-center justify-center mb-4">
                  <Palette size={32} />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">No products match your filters</h3>
                <p className="text-sm text-gray-500 max-w-sm mx-auto mb-5">
                  Try adjusting your price range, unchecking some categories, or clearing your active filters.
                </p>
                <button
                  onClick={handleResetAll}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold rounded-full shadow-brand transition-all cursor-pointer"
                >
                  <RotateCcw size={14} />
                  Clear All Filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
