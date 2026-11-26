import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders } from '../services/orderService';
import { ShoppingBag, Eye, Calendar, DollarSign, AlertCircle } from 'lucide-react';
import { formatINR } from '../utils/formatCurrency';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getMyOrders();
        setOrders(data || []);
      } catch (err) {
        console.error('Failed to load user orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-12 text-center">
            <ShoppingBag className="h-12 w-12 text-indigo-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white">No orders placed yet</h3>
            <p className="text-slate-400 text-sm mt-1">Once you complete checkouts, your history will appear here.</p>
            <Link
              to="/products"
              className="inline-block bg-indigo-650 hover:bg-indigo-755 text-white font-bold text-sm px-6 py-2 rounded-full mt-4 transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-800 text-left text-xs md:text-sm">
                <thead className="bg-slate-955 text-slate-400 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Total Amount</th>
                    <th className="px-6 py-4">Payment</th>
                    <th className="px-6 py-4">Delivery</th>
                    <th className="px-6 py-4 text-center">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900 text-slate-300">
                  {orders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-850 transition-colors">
                      <td className="px-6 py-4 font-mono text-[10px] md:text-xs text-indigo-400">
                        {order._id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="flex items-center space-x-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-500" />
                          <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-white whitespace-nowrap">
                        {formatINR(order.totalAmount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            order.paymentStatus === 'paid'
                              ? 'bg-emerald-500/10 text-emerald-450'
                              : 'bg-amber-500/10 text-amber-450'
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            order.orderStatus === 'delivered'
                              ? 'bg-indigo-500/10 text-indigo-400'
                              : 'bg-blue-500/10 text-blue-400'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <Link
                          to={`/order-confirmation/${order._id}`}
                          className="inline-flex items-center space-x-1 text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
                        >
                          <Eye className="h-4.5 w-4.5" />
                          <span>Details</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
