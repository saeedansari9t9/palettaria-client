import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Heart } from 'lucide-react';
import { useCartStore } from '../store';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function ProductCard({ product }) {
  const addItem = useCartStore(s => s.addItem);
  const [wished, setWished] = useState(false);
  const [adding, setAdding] = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    setAdding(true);
    addItem(product);
    toast.success(`${product.name} added to cart!`, {
      style: { borderRadius: '12px', background: '#fff', color: '#333' },
      iconTheme: { primary: '#e04d95', secondary: '#fff' },
    });
    setTimeout(() => setAdding(false), 600);
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link
      to={`/product/${product._id || product.id}`}
      className="group card flex flex-col hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
    >
      {/* Image */}
      <div className="relative overflow-hidden bg-gray-50 aspect-[4/3]">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.badge && (
            <span className="badge bg-brand-500 text-white shadow-sm">{product.badge}</span>
          )}
          {discount > 0 && (
            <span className="badge bg-accent-500 text-white shadow-sm">-{discount}%</span>
          )}
        </div>
        {/* Wishlist */}
        <button
          onClick={e => { e.preventDefault(); setWished(v => !v); }}
          className={`absolute top-3 right-3 p-2 rounded-full glassmorphism shadow-sm transition-all ${wished ? 'text-brand-500' : 'text-gray-400 hover:text-brand-400'}`}
          aria-label="Wishlist"
        >
          <Heart size={16} className={wished ? 'fill-brand-500' : ''} />
        </button>
        {/* Quick Add Overlay */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 p-3">
          <button
            onClick={handleAdd}
            className={`w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all ${
              adding
                ? 'bg-green-500 scale-95'
                : 'bg-brand-500 hover:bg-brand-600 shadow-brand'
            }`}
          >
            {adding ? '✓ Added!' : 'Quick Add'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <span className="text-xs text-brand-500 font-semibold uppercase tracking-wide mb-1">{product.category}</span>
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-brand-600 transition-colors">
          {product.name}
        </h3>
        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <div className="flex">
            {[1,2,3,4,5].map(s => (
              <Star
                key={s}
                size={13}
                className={s <= Math.round(product.rating || 5) ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500">({product.reviews || 0})</span>
        </div>
        {/* Price */}
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-gray-900">Rs. {product.price.toLocaleString()}</span>
            {product.originalPrice && (
              <span className="text-sm text-gray-400 line-through">Rs. {product.originalPrice.toLocaleString()}</span>
            )}
          </div>
          <button
            onClick={handleAdd}
            className="p-2 rounded-xl bg-brand-50 text-brand-600 hover:bg-brand-500 hover:text-white transition-all duration-200"
            aria-label="Add to cart"
          >
            <ShoppingBag size={16} />
          </button>
        </div>
      </div>
    </Link>
  );
}
