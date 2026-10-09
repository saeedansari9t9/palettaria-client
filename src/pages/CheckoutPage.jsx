import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCartStore, useOrderStore } from '../store';
import { CheckCircle, CreditCard, Truck, Building2, Smartphone, MessageCircle, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

const WHATSAPP_PHONE = import.meta.env.VITE_WHATSAPP_PHONE || '923278282721';

const getCleanWhatsAppPhone = (phone = WHATSAPP_PHONE) => {
  let clean = String(phone).replace(/[^0-9]/g, '');
  if (clean.startsWith('0')) {
    clean = '92' + clean.slice(1);
  }
  return clean || '923278282721';
};

export const createWhatsAppUrl = (phone, text) => {
  const cleanPhone = getCleanWhatsAppPhone(phone);
  return `https://api.whatsapp.com/send/?phone=${cleanPhone}&text=${encodeURIComponent(text)}`;
};

const PAYMENT_METHODS = [
  {
    id: 'whatsapp',
    label: 'Order Directly via WhatsApp',
    icon: <MessageCircle size={20} className="text-[#25D366]" />,
    desc: 'Instant confirmation & chat on WhatsApp with full items, specifications & address',
    badge: 'Direct & Fast'
  },
  { id: 'cod',           label: 'Cash on Delivery',  icon: <Truck size={18} />,       desc: 'Pay when you receive your order' },
  { id: 'jazzcash',      label: 'JazzCash',           icon: <Smartphone size={18} />,  desc: 'Send to 0327-8282721' },
  { id: 'easypaisa',     label: 'EasyPaisa',          icon: <Smartphone size={18} />,  desc: 'Send to 0327-8282721' },
  { id: 'bank_transfer', label: 'Bank Transfer',      icon: <Building2 size={18} />,   desc: 'Meezan / HBL — details after order' },
];

export const buildWhatsAppOrderMessage = ({ orderId, form, items, subtotal, shipping, total, paymentMethod }) => {
  let msg = `🎨 *PALETTARIA - NEW ORDER*\n`;
  if (orderId) msg += `📋 *Order ID:* #${orderId}\n`;
  msg += `─────────────────────────\n\n`;

  msg += `👤 *CUSTOMER DETAILS*\n`;
  msg += `• *Name:* ${form.name}\n`;
  msg += `• *Phone:* ${form.phone}\n`;
  if (form.email) msg += `• *Email:* ${form.email}\n`;
  msg += `• *Delivery Address:* ${form.address}${form.city ? ', ' + form.city : ''}\n`;
  if (form.note && form.note.trim()) {
    msg += `• *Special Notes / Color / Custom Request:* ${form.note.trim()}\n`;
  }

  msg += `\n🛒 *ORDER ITEMS (${items.length})*\n`;
  items.forEach((item, idx) => {
    msg += `\n${idx + 1}. *${item.name}*\n`;
    msg += `   • *Quantity:* ${item.qty}\n`;
    msg += `   • *Price:* Rs. ${(item.price * item.qty).toLocaleString()} (Rs. ${item.price.toLocaleString()} each)\n`;

    const specs = (item.specifications || []).filter(s => s && s.key && s.value && s.value.trim() !== '');
    if (specs.length > 0) {
      msg += `   • *Specifications & Details:*\n`;
      specs.forEach(s => {
        msg += `     - ${s.key}: ${s.value}\n`;
      });
    }
  });

  msg += `\n─────────────────────────\n`;
  msg += `💰 *Subtotal:* Rs. ${subtotal.toLocaleString()}\n`;
  msg += `🚚 *Shipping:* ${shipping === 0 ? 'FREE' : `Rs. ${shipping.toLocaleString()}`}\n`;
  msg += `✨ *Total Payable:* Rs. ${total.toLocaleString()}\n`;
  msg += `💳 *Payment Option:* ${paymentMethod === 'whatsapp' ? 'Direct WhatsApp Order' : paymentMethod?.toUpperCase()}\n`;
  msg += `─────────────────────────\n\n`;
  msg += `_Please confirm my order and share delivery details. Thank you!_ ✨`;

  return msg;
};

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const addOrder = useOrderStore(s => s.addOrder);
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=info, 2=payment, 3=success
  const [placedOrder, setPlacedOrder] = useState(null);

  const [form, setForm] = useState({
    name: '', email: '', phone: '', address: '', city: '', note: '', payment: 'whatsapp'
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

  const executeOrder = async (chosenPayment) => {
    const paymentMethod = chosenPayment || form.payment;
    const isWhatsApp = paymentMethod === 'whatsapp';

    // Prepare popup before async call to avoid browser blocking
    let win = null;
    if (isWhatsApp) {
      win = window.open('about:blank', '_blank');
    }

    const orderData = {
      customer: form.name,
      email: form.email,
      phone: form.phone,
      address: `${form.address}${form.city ? ', ' + form.city : ''}`,
      items: items.map(i => ({
        id: i._id || i.id,
        name: i.name,
        price: i.price,
        qty: i.qty,
        specifications: i.specifications || []
      })),
      total,
      paymentMethod,
      note: form.note,
    };

    const res = await addOrder(orderData);
    if (res.ok) {
      setPlacedOrder(res.data);
      const cleanPhone = getCleanWhatsAppPhone(WHATSAPP_PHONE);
      const msg = buildWhatsAppOrderMessage({
        orderId: res.data.id,
        form: { ...form, payment: paymentMethod },
        items,
        subtotal,
        shipping,
        total,
        paymentMethod
      });
      const whatsappUrl = createWhatsAppUrl(WHATSAPP_PHONE, msg);

      if (isWhatsApp) {
        if (win) {
          win.location.href = whatsappUrl;
        } else {
          window.open(whatsappUrl, '_blank');
        }
      } else if (win) {
        win.close();
      }

      clearCart();
      setStep(3);
      toast.success(isWhatsApp ? 'Order saved! Redirecting to WhatsApp... 💬' : 'Order placed successfully! 🎉');
    } else {
      if (win) win.close();
      toast.error(res.error || 'Failed to place order');
    }
  };

  const handlePlaceOrder = () => executeOrder(form.payment);

  const handleQuickWhatsAppOrder = (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address) {
      toast.error('Please enter Name, Phone and Delivery Address');
      return;
    }
    setForm(f => ({ ...f, payment: 'whatsapp' }));
    executeOrder('whatsapp');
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
  if (step === 3) {
    const cleanPhone = getCleanWhatsAppPhone(WHATSAPP_PHONE);
    const finalItems = placedOrder?.items?.length ? placedOrder.items : items;
    const finalMsg = buildWhatsAppOrderMessage({
      orderId: placedOrder?.id,
      form,
      items: finalItems,
      subtotal,
      shipping,
      total,
      paymentMethod: form.payment
    });
    const finalWhatsAppUrl = createWhatsAppUrl(WHATSAPP_PHONE, finalMsg);

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-20 px-4 py-12">
        <div className="card max-w-lg w-full p-8 text-center animate-fade-in shadow-xl">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <h2 className="font-display text-2xl font-bold text-gray-900 mb-2">Order Placed! 🎉</h2>
          <p className="text-gray-600 mb-1">Order ID: <span className="font-bold text-brand-600">{placedOrder?.id}</span></p>
          <p className="text-gray-500 text-sm mb-6">
            We've saved your order in our system. You can connect with us directly on WhatsApp!
          </p>

          {/* Prominent WhatsApp Link */}
          <a
            href={finalWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-4 inline-flex items-center justify-center gap-2.5 w-full py-4 px-6 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white font-semibold transition-all shadow-md active:scale-95 text-base"
          >
            <MessageCircle size={22} />
            {form.payment === 'whatsapp' ? 'Open WhatsApp Chat' : 'Confirm Order on WhatsApp'}
          </a>

          {form.payment !== 'whatsapp' && form.payment !== 'cod' && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm text-amber-800 text-left">
              <p className="font-semibold mb-1">📌 Payment Verification</p>
              <p>Please send your payment screenshot on WhatsApp to confirm your order.</p>
            </div>
          )}

          <div className="flex gap-3 mt-3">
            <Link to="/orders" className="btn-secondary flex-1 justify-center py-3">View Orders</Link>
            <Link to="/shop" className="btn-primary flex-1 justify-center py-3">Shop More</Link>
          </div>
        </div>
      </div>
    );
  }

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
                  <label className="label">Special Instructions / Custom Requests (Colors, Variants, Notes)</label>
                  <textarea className="input resize-none h-20" placeholder="e.g. Custom colour choice, specific size, name lettering..." value={form.note} onChange={set('note')} />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button type="submit" className="btn-primary flex-1 justify-center py-4 cursor-pointer">
                    Continue to Payment →
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickWhatsAppOrder}
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full border-2 border-[#25D366] text-[#128C7E] hover:bg-[#25D366]/10 font-semibold transition-all cursor-pointer text-sm shadow-xs"
                  >
                    <MessageCircle size={18} className="text-[#25D366]" />
                    Direct Order via WhatsApp
                  </button>
                </div>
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
                          form.payment === m.id
                            ? m.id === 'whatsapp'
                              ? 'border-[#25D366] bg-[#25D366]/5 shadow-xs'
                              : 'border-brand-500 bg-brand-50 shadow-xs'
                            : 'border-gray-200 hover:border-brand-300'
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
                        <span className="shrink-0">{m.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-gray-900 text-sm">{m.label}</p>
                            {m.badge && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#25D366]/15 text-[#128C7E] uppercase tracking-wider">
                                {m.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">{m.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>

                  {form.payment === 'whatsapp' && (
                    <div className="mt-4 p-4 bg-[#25D366]/10 rounded-xl border border-[#25D366]/30 text-sm text-[#128C7E]">
                      <p className="font-semibold flex items-center gap-1.5 mb-1">
                        <MessageCircle size={16} /> Instant WhatsApp Order:
                      </p>
                      <p className="text-xs leading-relaxed text-gray-700">
                        When you place this order, it will automatically open WhatsApp with your full address, item list, and specifications. You can chat directly with us to confirm!
                      </p>
                    </div>
                  )}

                  {form.payment !== 'whatsapp' && form.payment !== 'cod' && (
                    <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200 text-sm text-amber-800">
                      <p className="font-semibold">📌 After placing order:</p>
                      <p>Send payment screenshot to <strong>@palettaria</strong> on Instagram or WhatsApp to confirm your order.</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="btn-ghost px-6 cursor-pointer">← Back</button>
                  {form.payment === 'whatsapp' ? (
                    <button
                      onClick={handlePlaceOrder}
                      className="flex-1 py-4 text-white font-semibold rounded-full bg-[#25D366] hover:bg-[#20ba5a] flex items-center justify-center gap-2.5 shadow-lg active:scale-95 transition-all cursor-pointer text-base"
                    >
                      <MessageCircle size={20} />
                      Order via WhatsApp — Rs. {total.toLocaleString()}
                    </button>
                  ) : (
                    <button
                      onClick={handlePlaceOrder}
                      className="btn-primary flex-1 justify-center py-4 cursor-pointer text-base"
                    >
                      Place Order — Rs. {total.toLocaleString()}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="card p-6 h-fit sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4">Your Order</h2>
            <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
              {items.map(item => (
                <div key={item.id} className="flex gap-3 text-sm">
                  <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 line-clamp-1">{item.name}</p>
                    <p className="text-gray-500 text-xs">×{item.qty}</p>
                    {item.specifications && item.specifications.filter(s => s && s.value).length > 0 && (
                      <p className="text-[11px] text-gray-400 truncate mt-0.5">
                        {item.specifications.filter(s => s && s.value).map(s => `${s.key}: ${s.value}`).join(' • ')}
                      </p>
                    )}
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
