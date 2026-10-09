import { useOrderStore, useAuthStore } from '../store';
import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle, Truck, XCircle } from 'lucide-react';

const STATUS_CONFIG = {
  pending:    { label: 'Pending',    color: 'bg-amber-100 text-amber-700',  icon: <Clock size={14} /> },
  processing: { label: 'Processing', color: 'bg-blue-100 text-blue-700',    icon: <Package size={14} /> },
  shipped:    { label: 'Shipped',    color: 'bg-indigo-100 text-indigo-700',icon: <Truck size={14} /> },
  delivered:  { label: 'Delivered',  color: 'bg-green-100 text-green-700',  icon: <CheckCircle size={14} /> },
  cancelled:  { label: 'Cancelled',  color: 'bg-red-100 text-red-700',      icon: <XCircle size={14} /> },
};

export default function OrdersPage() {
  const { orders } = useOrderStore();
  const { user } = useAuthStore();

  const myOrders = user
    ? orders.filter(o => o.email === user.email || o.customer === user.name)
    : [];

  if (!user) return (
    <div className="min-h-screen flex flex-col items-center justify-center pt-20 text-center px-4">
      <div className="text-6xl mb-4">🔒</div>
      <h2 className="text-xl font-bold text-gray-800 mb-4">Please login to view orders</h2>
      <Link to="/login" className="btn-primary">Login</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

        {myOrders.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No orders yet</h3>
            <p className="text-gray-500 mb-6">Start shopping to see your orders here!</p>
            <Link to="/shop" className="btn-primary">Shop Now</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {myOrders.map(order => {
              const st = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
              return (
                <div key={order.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div>
                      <span className="font-bold text-brand-600">{order.id}</span>
                      <span className="text-gray-500 text-sm ml-2">
                        {new Date(order.createdAt).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <span className={`badge flex items-center gap-1 ${st.color}`}>
                      {st.icon} {st.label}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between">
                        <span>{item.name} ×{item.qty}</span>
                        <span>Rs. {(item.price * item.qty).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
                    <div className="text-sm text-gray-500">
                      Payment: <span className="capitalize font-medium">{order.paymentMethod?.replace('_', ' ') || 'N/A'}</span>
                      <span className={`ml-2 badge ${
                        order.paymentStatus === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-semibold'
                          : order.paymentStatus === 'advance_received'
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/60 font-semibold'
                          : 'bg-amber-50 text-amber-700 border border-amber-200/60 font-semibold'
                      }`}>
                        {order.paymentStatus === 'advance_received'
                          ? `Advance: Rs. ${(order.advanceAmount || 0).toLocaleString()}`
                          : (order.paymentStatus?.replace('_', ' ') || 'pending')}
                      </span>
                      {order.paymentStatus === 'advance_received' && (
                        <span className="ml-2 text-xs text-amber-700 font-bold bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-full">
                          Remaining Due: Rs. {Math.max(0, order.total - (order.advanceAmount || 0)).toLocaleString()}
                        </span>
                      )}
                    </div>
                    <span className="font-bold text-gray-900">Total: Rs. {(order.total || 0).toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
