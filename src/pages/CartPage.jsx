import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, ArrowRight } from 'lucide-react';
import { useCartStore } from '../store';

export default function CartPage() {
  const { items, updateQty, removeItem, total } = useCartStore();
  const cartTotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = cartTotal >= 2000 ? 0 : 200;

  if (items.length === 0) return (
    <div className="min-h-screen flex flex-col items-center justify-center pt-20 bg-gray-50 text-center px-4">
      <div className="text-8xl mb-6 animate-float">🛍️</div>
      <h2 className="text-2xl font-bold text-gray-800 mb-3">Your cart is empty</h2>
      <p className="text-gray-500 mb-8">Add some beautiful handmade pieces!</p>
      <Link to="/shop" className="btn-primary">
        <ShoppingBag size={18} /> Continue Shopping
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(item => {
              const itemId = item._id || item.id;
              return (
                <div key={itemId} className="card p-4 flex gap-4 animate-fade-in">
                  <Link to={`/product/${itemId}`}>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 rounded-xl object-cover shrink-0"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <Link to={`/product/${itemId}`} className="font-semibold text-gray-900 hover:text-brand-600 transition-colors line-clamp-2">{item.name}</Link>
                      <button
                        onClick={() => removeItem(itemId)}
                        className="text-gray-400 hover:text-red-500 transition-colors shrink-0"
                        aria-label="Remove"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-sm text-brand-500 mt-0.5">{item.category}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                        <button onClick={() => updateQty(itemId, item.qty - 1)} className="p-2 hover:bg-gray-100 transition-colors"><Minus size={14} /></button>
                        <span className="px-3 font-semibold text-sm">{item.qty}</span>
                        <button onClick={() => updateQty(itemId, item.qty + 1)} className="p-2 hover:bg-gray-100 transition-colors"><Plus size={14} /></button>
                      </div>
                      <span className="font-bold text-gray-900">Rs. {(item.price * item.qty).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}

            <Link to="/shop" className="btn-ghost text-sm">
              <ArrowLeft size={16} /> Continue Shopping
            </Link>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h2 className="font-semibold text-lg text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({items.reduce((s,i) => s + i.qty, 0)} items)</span>
                  <span>Rs. {cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-semibold' : ''}>
                    {shipping === 0 ? 'FREE 🎉' : `Rs. ${shipping}`}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-brand-500 bg-brand-50 p-2 rounded-lg">
                    Add Rs. {(2000 - cartTotal).toLocaleString()} more for free shipping!
                  </p>
                )}
                <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-gray-900 text-base">
                  <span>Total</span>
                  <span>Rs. {(cartTotal + shipping).toLocaleString()}</span>
                </div>
              </div>

              <Link to="/checkout" className="btn-primary w-full justify-center mt-6 py-4">
                Proceed to Checkout <ArrowRight size={18} />
              </Link>

              <div className="mt-4 text-center">
                <p className="text-xs text-gray-400">🔒 Secure checkout · Cash on Delivery available</p>
              </div>

              {/* Payment Methods */}
              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                {['JazzCash', 'EasyPaisa', 'Bank Transfer', 'COD'].map(m => (
                  <span key={m} className="px-2 py-1 bg-gray-100 text-xs rounded text-gray-600">{m}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
