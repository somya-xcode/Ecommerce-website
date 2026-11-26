import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle, CreditCard, ShieldCheck, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { createOrder, createRazorpayOrder, verifyRazorpayPayment } from '../services/orderService';
import { formatINR } from '../utils/formatCurrency';

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const initialAddress = {
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
};

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, cartTotal, clearCart } = useCart();
  const [shippingAddress, setShippingAddress] = useState(initialAddress);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const deliveryFee = cartTotal >= 999 ? 0 : 99;
  const estimatedTotal = cartTotal + deliveryFee;
  const orderItems = cartItems.map(({ product, quantity }) => ({ product, quantity }));

  const handleAddressChange = (event) => {
    setShippingAddress((address) => ({
      ...address,
      [event.target.name]: event.target.value,
    }));
  };

  const completeOrder = (order) => {
    clearCart();
    navigate(`/order-confirmation/${order._id}`);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsProcessing(true);

    try {
      if (paymentMethod === 'cod') {
        const order = await createOrder({
          items: orderItems,
          shippingAddress,
          paymentMethod: 'cod',
        });
        completeOrder(order);
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded) throw new Error('Unable to load Razorpay checkout. Check your connection and try again.');

      const checkoutOrder = await createRazorpayOrder(orderItems);
      const checkout = new window.Razorpay({
        key: checkoutOrder.keyId,
        amount: checkoutOrder.amount,
        currency: checkoutOrder.currency,
        name: 'Aura Shop',
        description: 'Your Aura Shop order',
        order_id: checkoutOrder.id,
        prefill: { name: user?.name || '', email: user?.email || '' },
        theme: { color: '#315b4c' },
        modal: {
          ondismiss: () => setIsProcessing(false),
        },
        handler: async (paymentResponse) => {
          try {
            const order = await verifyRazorpayPayment({
              ...paymentResponse,
              items: orderItems,
              shippingAddress,
            });
            completeOrder(order);
          } catch (verificationError) {
            setError(
              verificationError.response?.data?.message ||
                'We could not verify the payment. Please contact support before trying again.'
            );
            setIsProcessing(false);
          }
        },
      });

      checkout.on('payment.failed', (paymentError) => {
        setError(paymentError.error?.description || 'Payment was not completed. You can try again.');
        setIsProcessing(false);
      });
      checkout.open();
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          submitError.message ||
          'Unable to place your order. Please try again.'
      );
      setIsProcessing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[65vh] bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-4">
        <h1 className="text-xl font-bold">Your bag is empty</h1>
        <Link to="/products" className="mt-3 text-indigo-400 hover:underline">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs text-indigo-300 font-semibold uppercase tracking-widest">Aura Shop • Checkout</p>
          <h1 className="mt-2 text-3xl font-bold text-white">Complete your order</h1>
          <p className="mt-1 text-sm text-slate-400">Secure checkout with delivery across India.</p>
        </div>

        {error && (
          <div role="alert" className="mb-6 flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-sm text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
              <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
                <Truck className="h-5 w-5 text-indigo-300" />
                Delivery address
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className="mb-1 block text-xs font-medium text-slate-300">Street address</span>
                  <input name="street" autoComplete="street-address" required value={shippingAddress.street} onChange={handleAddressChange} className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400" />
                </label>
                <label>
                  <span className="mb-1 block text-xs font-medium text-slate-300">City</span>
                  <input name="city" autoComplete="address-level2" required value={shippingAddress.city} onChange={handleAddressChange} className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400" />
                </label>
                <label>
                  <span className="mb-1 block text-xs font-medium text-slate-300">State</span>
                  <input name="state" autoComplete="address-level1" required value={shippingAddress.state} onChange={handleAddressChange} className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400" />
                </label>
                <label>
                  <span className="mb-1 block text-xs font-medium text-slate-300">PIN code</span>
                  <input name="postalCode" autoComplete="postal-code" inputMode="numeric" pattern="[1-9][0-9]{5}" title="Enter a valid 6-digit Indian PIN code" required value={shippingAddress.postalCode} onChange={handleAddressChange} className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400" />
                </label>
                <label>
                  <span className="mb-1 block text-xs font-medium text-slate-300">Country</span>
                  <input name="country" autoComplete="country-name" required value={shippingAddress.country} onChange={handleAddressChange} className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400" />
                </label>
              </div>
            </section>

            <section className="rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                <CreditCard className="h-5 w-5 text-indigo-300" />
                Payment method
              </h2>
              <div className="space-y-3">
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-700 p-4 hover:border-slate-500">
                  <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="mt-1 accent-indigo-500" />
                  <span>
                    <span className="block text-sm font-semibold text-white">Cash on Delivery</span>
                    <span className="mt-1 block text-xs text-slate-400">Pay when your order arrives.</span>
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-700 p-4 hover:border-slate-500">
                  <input type="radio" name="paymentMethod" value="razorpay" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} className="mt-1 accent-indigo-500" />
                  <span>
                    <span className="block text-sm font-semibold text-white">UPI, cards & more</span>
                    <span className="mt-1 block text-xs text-slate-400">Secure online payment powered by Razorpay.</span>
                  </span>
                </label>
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Online orders are confirmed only after server-side payment verification.
              </p>
            </section>
          </div>

          <aside className="h-fit rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="border-b border-slate-800 pb-4 text-lg font-semibold text-white">Order summary</h2>
            <div className="my-4 max-h-56 space-y-3 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.product} className="flex justify-between gap-3 text-sm">
                  <span className="line-clamp-2 text-slate-300">{item.name} × {item.quantity}</span>
                  <span className="shrink-0 text-white">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-3 border-t border-slate-800 pt-4 text-sm">
              <div className="flex justify-between text-slate-400"><span>Subtotal</span><span className="text-white">{formatINR(cartTotal)}</span></div>
              <div className="flex justify-between text-slate-400"><span>Delivery</span><span className="text-white">{deliveryFee ? formatINR(deliveryFee) : 'Free'}</span></div>
              <div className="flex justify-between border-t border-slate-800 pt-3 font-bold text-white"><span>Total</span><span>{formatINR(estimatedTotal)}</span></div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-500">The final total is recalculated from current product prices and stock on the server.</p>
            <button type="submit" disabled={isProcessing} className="mt-5 w-full rounded-md bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60">
              {isProcessing ? 'Processing…' : paymentMethod === 'cod' ? 'Place order' : 'Continue to payment'}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-500" /> Secure checkout
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
