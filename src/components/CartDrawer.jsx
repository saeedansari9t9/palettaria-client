import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, X, ArrowRight } from 'lucide-react';
import { useCartStore } from '../store';

export default function CartDrawer({ isOpen, onClose }) {
  const { items, updateQty, removeItem } = useCartStore();
  const cartTotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = cartTotal >= 2000 ? 0 : 200;

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] transition-opacity"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-[70] flex flex-col animate-slide-up sm:animate-none transform transition-transform duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 className="text-xl font-bold font-display text-gray-900 flex items-center gap-2">
            <ShoppingBag size={20} className="text-brand-500" />
            Your Cart
          </h2>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="text-6xl mb-4">🛍️</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Your cart is empty</h3>
              <p className="text-gray-500 mb-6 text-sm">Looks like you haven't added anything yet.</p>
              <button onClick={onClose} className="btn-primary text-sm px-6 py-2.5">
                Start Shopping
              </button>
            </div>
          ) : (
            items.map(item => {
              const itemId = item._id || item.id;
              return (
                <div key={itemId} className="flex gap-4 p-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                  <Link to={`/product/${itemId}`} onClick={onClose} className="shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <Link to={`/product/${itemId}`} onClick={onClose} className="font-semibold text-sm text-gray-900 hover:text-brand-600 line-clamp-2 leading-tight">
                          {item.name}
                        </Link>
                        <button
                          onClick={() => removeItem(itemId)}
                          className="text-gray-400 hover:text-red-500 p-1 shrink-0"
                          aria-label="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <p className="text-xs text-brand-500 mt-1">{item.category}</p>
                    </div>
                    
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-gray-50">
                        <button onClick={() => updateQty(itemId, item.qty - 1)} className="p-1 hover:bg-gray-200 transition-colors text-gray-600"><Minus size={12} /></button>
                        <span className="px-2 font-semibold text-xs text-gray-700 w-6 text-center">{item.qty}</span>
                        <button onClick={() => updateQty(itemId, item.qty + 1)} className="p-1 hover:bg-gray-200 transition-colors text-gray-600"><Plus size={12} /></button>
                      </div>
                      <span className="font-bold text-sm text-gray-900">Rs. {(item.price * item.qty).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 p-4 bg-gray-50">
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-medium text-gray-900">Rs. {cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-semibold' : 'font-medium text-gray-900'}>
                  {shipping === 0 ? 'FREE 🎉' : `Rs. ${shipping}`}
                </span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-brand-600 bg-brand-50 p-2 rounded text-center">
                  Add Rs. {(2000 - cartTotal).toLocaleString()} more for free shipping!
                </p>
              )}
              <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-200">
                <span>Total</span>
                <span>Rs. {(cartTotal + shipping).toLocaleString()}</span>
              </div>
            </div>
            
            <Link 
              to="/checkout" 
              onClick={onClose}
              className="btn-primary w-full justify-center py-3.5 text-sm"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
