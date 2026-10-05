import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, ChevronDown, X, Palette } from 'lucide-react';
import { useProductStore, CATEGORIES } from '../store';
import ProductCard from '../components/ProductCard';
import shopBg from '../assets/shop1.png';

const SORT_OPTIONS = [
  { value: 'featured',  label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc',label: 'Price: High → Low' },
  { value: 'rating',    label: 'Top Rated' },
];

export default function ShopPage() {
  const { products: storeProducts, fetchProducts, loading } = useProductStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sort, setSort] = useState('featured');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const activeCat = searchParams.get('cat') || 'All';
  const searchQ   = searchParams.get('q') || '';
  const badgeFilter = searchParams.get('badge') || '';

  const setCat = (cat) => {
    const p = new URLSearchParams(searchParams);
    if (cat === 'All') p.delete('cat'); else p.set('cat', cat);
    p.delete('q'); p.delete('badge');
    setSearchParams(p);
  };

  const products = useMemo(() => {
    let list = [...storeProducts].filter(p => p.active !== false);
    if (activeCat !== 'All') list = list.filter(p => p.category === activeCat);
    if (searchQ) list = list.filter(p =>
      p.name.toLowerCase().includes(searchQ.toLowerCase()) ||
      p.tags?.some(t => t.includes(searchQ.toLowerCase()))
    );
    if (badgeFilter) list = list.filter(p => p.badge === badgeFilter);
    if (sort === 'price_asc')  list.sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'rating')     list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [activeCat, searchQ, badgeFilter, sort, storeProducts]);

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Header */}
      <div 
        className="relative py-28 md:py-40 text-center text-white bg-cover bg-center bg-no-repeat overflow-hidden"
        style={{
          backgroundImage: `url(${shopBg})`,
        }}
      >
        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-black/30" />
        
        <div className="relative z-10">
          <h1 className="font-display text-4xl font-bold mb-2">Our Collection</h1>
          <p className="text-brand-100">Handmade with love — {storeProducts.length} unique products</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          {/* Category pills */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCat(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  activeCat === cat
                    ? 'bg-brand-500 text-white shadow-brand'
                    : 'bg-white text-gray-600 hover:bg-brand-50 hover:text-brand-600 border border-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {searchQ && (
              <span className="flex items-center gap-1 px-3 py-1.5 bg-brand-100 text-brand-700 rounded-full text-sm">
                "{searchQ}"
                <button onClick={() => { const p = new URLSearchParams(searchParams); p.delete('q'); setSearchParams(p); }}>
                  <X size={14} />
                </button>
              </span>
            )}
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="input py-2 pl-3 pr-8 text-sm w-auto cursor-pointer"
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* Results count */}
        <p className="text-sm text-gray-500 mb-6">{products.length} product{products.length !== 1 ? 's' : ''} found</p>

        {/* Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map(p => <ProductCard key={p._id || p.id} product={p} />)}
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="text-brand-200 mb-6 flex justify-center"><Palette size={80} /></div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No products found</h3>
            <p className="text-gray-500">Try a different category or search term</p>
          </div>
        )}
      </div>
    </div>
  );
}
