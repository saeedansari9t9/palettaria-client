import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Star, ArrowLeft, Plus, Minus, Truck, Shield, RefreshCw, Search, Sparkles } from 'lucide-react';
import { useProductStore, useCartStore } from '../store';
import toast from 'react-hot-toast';
import ProductCard from '../components/ProductCard';
export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, fetchProducts, loading } = useProductStore();
  const product = products.find(p => p._id === id || p.id === Number(id));
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const addItem = useCartStore(s => s.addItem);

  useEffect(() => {
    if (products.length === 0) fetchProducts();
  }, [products.length, fetchProducts]);

  if (!product || product.active === false) return (
    <div className="min-h-screen flex items-center justify-center pt-20">
      <div className="text-center">
        <div className="text-gray-300 mb-6 flex justify-center"><Search size={80} /></div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Product not found</h2>
        <Link to="/shop" className="btn-primary mt-4">Back to Shop</Link>
      </div>
    </div>
  );

  const related = products.filter(p => p.category === product.category && (p._id !== product._id && p.id !== product.id)).slice(0, 4);
  const images = (product.images && product.images.length > 0) ? product.images : [product.image];
  const specs = (product.specifications || []).filter(s => s && s.key && s.value && s.value.trim() !== '');
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAdd = () => {
    addItem(product, qty);
    toast.success(`${product.name} ×${qty} added to cart!`, {
      style: { borderRadius: '12px' },
      iconTheme: { primary: '#e04d95', secondary: '#fff' },
    });
  };

  const handleBuyNow = () => {
    addItem(product, qty);
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-white pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link to="/" className="hover:text-brand-600">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-brand-600">Shop</Link>
          <span>/</span>
          <span className="text-gray-800 font-medium">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <div className="rounded-2xl overflow-hidden bg-gray-50 mb-3 aspect-square">
              <img
                src={images[activeImg]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      activeImg === i ? 'border-brand-500 shadow-brand' : 'border-gray-200 hover:border-brand-300'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            {product.badge && (
              <span className="badge bg-brand-100 text-brand-700 mb-3">{product.badge}</span>
            )}
            <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            <span className="text-sm text-brand-500 font-semibold">{product.category}</span>

            {/* Rating */}
            <div className="flex items-center gap-2 mt-3 mb-4">
              <div className="flex">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} size={16} className={s <= Math.round(product.rating || 5) ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'} />
                ))}
              </div>
              <span className="text-sm text-gray-500">{product.rating || 5.0} ({product.reviews || 0} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-bold text-gray-900">Rs. {product.price.toLocaleString()}</span>
              {product.originalPrice && (
                <>
                  <span className="text-lg text-gray-400 line-through">Rs. {product.originalPrice.toLocaleString()}</span>
                  <span className="badge bg-accent-100 text-accent-700">Save {discount}%</span>
                </>
              )}
            </div>

            <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {product.tags.map(t => (
                  <span key={t} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">#{t}</span>
                ))}
              </div>
            )}

            {/* Specifications / Key-Value Details */}
            {specs.length > 0 && (
              <div className="mb-6 rounded-2xl border border-gray-100 bg-gray-50/70 p-4 sm:p-5 shadow-xs">
                <div className="flex items-center gap-2 mb-3 pb-2.5 border-b border-gray-200/60">
                  <Sparkles size={16} className="text-brand-500" />
                  <h3 className="font-semibold text-gray-900 text-sm tracking-wide">Product Specifications</h3>
                </div>
                <div className="space-y-1.5">
                  {specs.map((item, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-baseline text-sm gap-1 sm:gap-4 py-1.5 border-b border-gray-100/80 last:border-b-0">
                      <span className="font-semibold text-gray-800 shrink-0 sm:w-44 text-xs sm:text-sm flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-400 shrink-0"></span>
                        {item.key}:
                      </span>
                      <span className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}


            {/* Qty */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-medium text-gray-700">Quantity:</span>
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="p-3 hover:bg-gray-100 transition-colors"
                >
                  <Minus size={14} />
                </button>
                <span className="px-5 py-2 font-semibold text-gray-900 min-w-[40px] text-center">{qty}</span>
                <button
                  onClick={() => setQty(q => q + 1)}
                  className="p-3 hover:bg-gray-100 transition-colors"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* CTA */}
            <div className="flex gap-3 mb-8">
              <button onClick={handleAdd} className="btn-primary flex-1 py-4 text-base justify-center">
                <ShoppingBag size={20} />
                Add to Cart — Rs. {(product.price * qty).toLocaleString()}
              </button>
              <button onClick={handleBuyNow} className="btn-secondary py-4 px-6 text-base cursor-pointer">
                Buy Now
              </button>
            </div>

            {/* Info chips */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: <Truck size={16} />, text: 'All-PK Delivery' },
                { icon: <Shield size={16} />, text: 'Handmade Quality' },
                { icon: <RefreshCw size={16} />, text: 'Custom Avail.' },
              ].map(i => (
                <div key={i.text} className="flex flex-col items-center gap-1.5 p-3 bg-gray-50 rounded-xl text-center">
                  <span className="text-brand-500">{i.icon}</span>
                  <span className="text-xs text-gray-600 font-medium">{i.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="section-title mb-8">You Might Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
