import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCartStore, useOrderStore } from '../store';
import { CheckCircle, CreditCard, Truck, Building2, Smartphone } from 'lucide-react';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { id: 'cod',           label: 'Cash on Delivery',  icon: <Truck size={18} />,       desc: 'Pay when you receive your order' },
  { id: 'jazzcash',      label: 'JazzCash',           icon: <Smartphone size={18} />,  desc: 'Send to 03XX-XXXXXXX' },
  { id: 'easypaisa',     label: 'EasyPaisa',          icon: <Smartphone size={18} />,  desc: 'Send to 03XX-XXXXXXX' },
  { id: 'bank_transfer', label: 'Bank Transfer',      icon: <Building2 size={18} />,   desc: 'Meezan / HBL — details after order' },
];

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const addOrder = useOrderStore(s => s.addOrder);
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=info, 2=payment, 3=success
  const [placedOrder, setPlacedOrder] = useState(null);

  const [form, setForm] = useState({
    name: '', email: '', phone: '', address: '', city: '', note: '', payment: 'cod'
  });

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal >= 2000 ? 0 : 200;
  const total = subtotal + shipping;

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleInfoSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address) {
      toast.error('Please fill all required fields');
      return;
    }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    const orderData = {
      customer: form.name,
      email: form.email,
      phone: form.phone,
      address: `${form.address}, ${form.city}`,
      items: items.map(i => ({ id: i._id || i.id, name: i.name, price: i.price, qty: i.qty })),
      total,
      paymentMethod: form.payment,
      note: form.note,
    };

    const res = await addOrder(orderData);
    if (res.ok) {
      setPlacedOrder(res.data);
      clearCart();
      setStep(3);
      toast.success('Order placed successfully! 🎉');
    } else {
      toast.error(res.error || 'Failed to place order');
    }
  };

  if (items.length === 0 && step !== 3) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-20 text-center px-4">
        <div className="text-6xl mb-4">🛍️</div>
        <h2 className="text-xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
        <Link to="/shop" className="btn-primary">Shop Now</Link>
      </div>
    );
  }

  // ── Step 3: Success ──────────────────────────────────────
  if (step === 3) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-20 px-4">
      <div className="card max-w-lg w-full p-8 text-center animate-fade-in">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={40} className="text-green-500" />
        </div>
        <h2 className="font-display text-2xl font-bold text-gray-900 mb-2">Order Placed! 🎉</h2>
        <p className="text-gray-600 mb-1">Order ID: <span className="font-bold text-brand-600">{placedOrder?.id}</span></p>
        <p className="text-gray-500 text-sm mb-6">
          We've received your order and will be in touch soon. Check your WhatsApp / DMs for updates!
        </p>
        {form.payment !== 'cod' && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm text-amber-800">
            <p className="font-semibold mb-1">Payment Instructions</p>
            <p>Please send your payment screenshot to <strong>@palettaria</strong> on Instagram or WhatsApp to confirm your order.</p>
          </div>
        )}
        <div className="flex gap-3">
          <Link to="/orders" className="btn-secondary flex-1 justify-center">View Orders</Link>
          <Link to="/shop" className="btn-primary flex-1 justify-center">Shop More</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        {/* Progress */}
        <div className="flex items-center gap-4 mb-8">
          {['Shipping Info', 'Payment'].map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                step > i + 1 ? 'bg-green-500 text-white' : step === i + 1 ? 'bg-brand-500 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span className={`text-sm font-medium ${step === i + 1 ? 'text-brand-600' : 'text-gray-400'}`}>{label}</span>
              {i < 1 && <div className="w-16 h-0.5 bg-gray-200" />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Step 1 */}
            {step === 1 && (
              <form onSubmit={handleInfoSubmit} className="card p-6 space-y-4">
                <h2 className="font-semibold text-gray-900 text-lg mb-2">Shipping Information</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Full Name *</label>
                    <input className="input" placeholder="Your Name" value={form.name} onChange={set('name')} required />
                  </div>
                  <div>
                    <label className="label">Phone Number *</label>
                    <input className="input" placeholder="03XX-XXXXXXX" value={form.phone} onChange={set('phone')} required />
                  </div>
                </div>
                <div>
                  <label className="label">Email Address</label>
                  <input className="input" type="email" placeholder="email@example.com" value={form.email} onChange={set('email')} />
                </div>
                <div>
                  <label className="label">Full Address *</label>
                  <textarea className="input resize-none h-20" placeholder="House/Flat No., Street, Block, Area" value={form.address} onChange={set('address')} required />
                </div>
                <div>
                  <label className="label">City</label>
                  <input className="input" placeholder="e.g. Lahore, Karachi, Islamabad" value={form.city} onChange={set('city')} />
                </div>
                <div>
                  <label className="label">Special Instructions / Custom Notes</label>
                  <textarea className="input resize-none h-20" placeholder="e.g. Custom colour, specific design request..." value={form.note} onChange={set('note')} />
                </div>
                <button type="submit" className="btn-primary w-full justify-center py-4">
                  Continue to Payment →
                </button>
              </form>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="card p-6">
                  <h2 className="font-semibold text-gray-900 text-lg mb-4">Select Payment Method</h2>
                  <div className="space-y-3">
                    {PAYMENT_METHODS.map(m => (
                      <label
                        key={m.id}
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          form.payment === m.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-brand-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={m.id}
                          checked={form.payment === m.id}
                          onChange={set('payment')}
                          className="accent-brand-500"
                        />
                        <span className="text-brand-600">{m.icon}</span>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">{m.label}</p>
                          <p className="text-xs text-gray-500">{m.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>

                  {form.payment !== 'cod' && (
                    <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200 text-sm text-amber-800">
                      <p className="font-semibold">📌 After placing order:</p>
                      <p>Send payment screenshot to <strong>@palettaria</strong> on Instagram or WhatsApp to confirm your order.</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="btn-ghost px-6">← Back</button>
                  <button onClick={handlePlaceOrder} className="btn-primary flex-1 justify-center py-4">
                    Place Order — Rs. {total.toLocaleString()}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="card p-6 h-fit sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4">Your Order</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map(item => (
                <div key={item.id} className="flex gap-3 text-sm">
                  <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 line-clamp-1">{item.name}</p>
                    <p className="text-gray-500">×{item.qty}</p>
                  </div>
                  <span className="font-semibold text-gray-900 shrink-0">Rs. {(item.price * item.qty).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 mt-4 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span><span>Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-semibold' : ''}>{shipping === 0 ? 'FREE' : `Rs. ${shipping}`}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-base border-t pt-2 mt-2">
                <span>Total</span><span>Rs. {total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
