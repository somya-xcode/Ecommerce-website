import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrderById } from '../services/orderService';
import { CheckCircle, Truck, Package, ShieldCheck, CreditCard, ArrowRight } from 'lucide-react';
import { formatINR } from '../utils/formatCurrency';

const OrderConfirmation = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await getOrderById(id);
        setOrder(data);
      } catch (err) {
        console.error('Failed to load confirmation details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center">
        <h2 className="text-xl font-bold">Receipt Not Found</h2>
        <Link to="/" className="text-indigo-400 hover:underline mt-2">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Success Header */}
        <div className="text-center bg-slate-900 border border-slate-850 p-8 rounded-3xl mb-8">
          <div className="inline-flex p-3 bg-emerald-500/10 rounded-full mb-4">
            <CheckCircle className="h-16 w-16 text-emerald-400" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Order Confirmed!</h1>
          <p className="text-slate-400 text-sm mt-2">
            {order.paymentMethod === 'cod'
              ? 'Thank you for your order. Please pay when your delivery arrives.'
              : 'Thank you for your purchase. Your payment was verified successfully.'}
          </p>
          <div className="mt-4 inline-block bg-slate-950 border border-slate-800 px-4 py-1.5 rounded-full text-xs font-mono text-indigo-300">
            ID: {order._id}
          </div>
        </div>

        {/* Order Info Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Items Purchased */}
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl">
            <h3 className="font-bold text-white text-base mb-4 flex items-center space-x-2 border-b border-slate-800 pb-2">
              <Package className="h-4.5 w-4.5 text-indigo-455" />
              <span>Items Purchased</span>
            </h3>
            <div className="space-y-4">
              {order.items?.map((item) => (
                <div key={item._id} className="flex justify-between items-center text-xs">
                  <div>
                    <p className="font-semibold text-white line-clamp-1">{item.name}</p>
                    <p className="text-slate-500 mt-0.5">Qty: {item.quantity} @ {formatINR(item.price)}</p>
                  </div>
                  <span className="text-indigo-300 font-extrabold">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="border-t border-slate-800 pt-4 flex justify-between font-extrabold text-sm text-white">
                <span>Order total</span>
                <span className="text-indigo-350">{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Delivery & Payment details */}
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl space-y-6">
            {/* Delivery address */}
            <div>
              <h3 className="font-bold text-white text-base mb-3 flex items-center space-x-2 border-b border-slate-800 pb-2">
                <Truck className="h-4.5 w-4.5 text-indigo-455" />
                <span>Delivery Address</span>
              </h3>
              <p className="text-xs text-slate-350 leading-relaxed">
                {order.shippingAddress?.street} <br />
                {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode} <br />
                {order.shippingAddress?.country}
              </p>
            </div>

            {/* Payment & status */}
            <div>
              <h3 className="font-bold text-white text-base mb-3 flex items-center space-x-2 border-b border-slate-800 pb-2">
                <CreditCard className="h-4.5 w-4.5 text-indigo-455" />
                <span>Status Info</span>
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Status:</span>
                  <span className="text-emerald-400 font-bold capitalize">{order.paymentStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Delivery Status:</span>
                  <span className="text-indigo-300 font-bold capitalize">{order.orderStatus}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Foot Actions */}
        <div className="flex justify-center space-x-4">
          <Link
            to="/myorders"
            className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 font-bold px-6 py-2.5 rounded-full transition-colors text-sm"
          >
            View Order History
          </Link>
          <Link
            to="/products"
            className="bg-indigo-650 hover:bg-indigo-755 text-white font-bold px-6 py-2.5 rounded-full transition-colors text-sm flex items-center space-x-1"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
