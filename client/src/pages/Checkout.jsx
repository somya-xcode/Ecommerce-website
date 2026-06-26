import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCart } from '../context/CartContext';
import { createPaymentIntent, createOrder } from '../services/orderService';
import { CreditCard, Truck, ShoppingBag, AlertCircle, Sparkles } from 'lucide-react';

// Dynamically initialize Stripe
const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder_key_for_development';
const stripePromise = stripeKey.includes('placeholder') ? null : loadStripe(stripeKey);

const ShippingAddressSection = ({ shippingAddress, handleInputChange }) => (
  <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl">
    <h2 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
      <Truck className="h-5 w-5 text-indigo-400" />
      <span>Shipping Address</span>
    </h2>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="md:col-span-2">
        <label className="block text-xs font-semibold text-slate-400 mb-1">Street Address</label>
        <input
          type="text"
          name="street"
          required
          value={shippingAddress.street}
          onChange={handleInputChange}
          className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
          placeholder="123 Main St"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">City</label>
        <input
          type="text"
          name="city"
          required
          value={shippingAddress.city}
          onChange={handleInputChange}
          className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
          placeholder="Metropolis"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">State / Province</label>
        <input
          type="text"
          name="state"
          required
          value={shippingAddress.state}
          onChange={handleInputChange}
          className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
          placeholder="NY"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">Postal Code</label>
        <input
          type="text"
          name="postalCode"
          required
          value={shippingAddress.postalCode}
          onChange={handleInputChange}
          className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
          placeholder="10001"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">Country</label>
        <input
          type="text"
          name="country"
          required
          value={shippingAddress.country}
          onChange={handleInputChange}
          className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
          placeholder="US"
        />
      </div>
    </div>
  </div>
);

const OrderSummarySection = ({ cartItems, cartTotal, finalTotal, isProcessing }) => (
  <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl sticky top-24">
    <h3 className="font-bold text-white text-lg mb-6 border-b border-slate-800 pb-2.5 flex items-center space-x-2">
      <ShoppingBag className="h-5 w-5 text-indigo-400" />
      <span>Order Summary</span>
    </h3>

    <div className="space-y-3 mb-6 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
      {cartItems.map((item) => (
        <div key={item.product} className="flex justify-between items-center text-xs">
          <span className="text-slate-350 line-clamp-1 max-w-[150px]">{item.name} x {item.quantity}</span>
          <span className="text-white font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      ))}
    </div>

    <div className="space-y-3 border-t border-slate-800 pt-4 text-xs mb-6">
      <div className="flex justify-between text-slate-400">
        <span>Subtotal</span>
        <span className="text-white font-semibold">${cartTotal.toFixed(2)}</span>
      </div>
      <div className="flex justify-between text-slate-400">
        <span>Shipping</span>
        <span className="text-white font-semibold">
          {cartTotal > 150 ? 'FREE' : '$10.00'}
        </span>
      </div>
      <div className="border-t border-slate-800 pt-3 flex justify-between font-bold text-sm text-white">
        <span>Grand Total</span>
        <span className="text-indigo-350">${finalTotal.toFixed(2)}</span>
      </div>
    </div>

    <button
      type="submit"
      disabled={isProcessing}
      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl flex items-center justify-center transition-colors disabled:opacity-50"
    >
      {isProcessing ? (
        <div className="h-5 w-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
      ) : (
        `Pay $${finalTotal.toFixed(2)}`
      )}
    </button>
  </div>
);

const MockCheckoutForm = ({ clientSecret, amount }) => {
  const navigate = useNavigate();
  const { cartItems, cartTotal, clearCart } = useCart();

  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'US',
  });

  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const finalTotal = cartTotal + (cartTotal > 150 ? 0 : 10);

  const handleInputChange = (e) => {
    setShippingAddress({
      ...shippingAddress,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsProcessing(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500)); // mock delay
      
      const orderData = {
        items: cartItems,
        shippingAddress,
        totalAmount: finalTotal,
        stripePaymentIntentId: clientSecret || `mock_secret_payment_${Date.now()}`,
      };

      const createdOrder = await createOrder(orderData);
      clearCart();
      navigate(`/order-confirmation/${createdOrder._id}`);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Payment processing failed. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <ShippingAddressSection shippingAddress={shippingAddress} handleInputChange={handleInputChange} />
        
        <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
            <CreditCard className="h-5 w-5 text-indigo-400" />
            <span>Payment Method</span>
          </h2>

          {error && (
            <div className="mb-4 bg-red-950/45 border border-red-500/45 text-red-200 p-3 rounded-lg flex items-center space-x-2 text-xs">
              <AlertCircle className="h-4.5 w-4.5 text-red-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-indigo-950/40 border border-indigo-500/40 p-4 rounded-xl text-indigo-350 text-xs mb-4">
            <div className="flex items-center space-x-2 font-bold mb-1">
              <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
              <span>Sandbox Mode Active</span>
            </div>
            <p>Stripe is running in mock mode. You do not need to enter actual credit card details. Click the purchase button to process a mock transaction.</p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-1">
        <OrderSummarySection cartItems={cartItems} cartTotal={cartTotal} finalTotal={finalTotal} isProcessing={isProcessing} />
      </div>
    </form>
  );
};

const StripeCheckoutForm = ({ clientSecret, amount }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { cartItems, cartTotal, clearCart } = useCart();

  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'US',
  });

  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const finalTotal = cartTotal + (cartTotal > 150 ? 0 : 10);

  const handleInputChange = (e) => {
    setShippingAddress({
      ...shippingAddress,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsProcessing(true);

    try {
      if (!stripe || !elements) {
        throw new Error('Stripe is not fully initialized. Try again.');
      }

      const cardElement = elements.getElement(CardElement);
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: 'Card Holder',
          },
        },
      });

      if (stripeError) {
        throw new Error(stripeError.message);
      }

      if (paymentIntent.status !== 'succeeded') {
        throw new Error('Payment status: ' + paymentIntent.status);
      }

      const orderData = {
        items: cartItems,
        shippingAddress,
        totalAmount: finalTotal,
        stripePaymentIntentId: paymentIntent.id,
      };

      const createdOrder = await createOrder(orderData);
      clearCart();
      navigate(`/order-confirmation/${createdOrder._id}`);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Payment processing failed. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <ShippingAddressSection shippingAddress={shippingAddress} handleInputChange={handleInputChange} />

        <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
            <CreditCard className="h-5 w-5 text-indigo-400" />
            <span>Payment Method</span>
          </h2>

          {error && (
            <div className="mb-4 bg-red-950/45 border border-red-500/45 text-red-200 p-3 rounded-lg flex items-center space-x-2 text-xs">
              <AlertCircle className="h-4.5 w-4.5 text-red-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '14px',
                    color: '#f8fafc',
                    fontFamily: 'Inter, system-ui, sans-serif',
                    '::placeholder': {
                      color: '#64748b',
                    },
                  },
                  invalid: {
                    color: '#ef4444',
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      <div className="lg:col-span-1">
        <OrderSummarySection cartItems={cartItems} cartTotal={cartTotal} finalTotal={finalTotal} isProcessing={isProcessing} />
      </div>
    </form>
  );
};

const Checkout = () => {
  const { cartItems } = useCart();
  const [clientSecret, setClientSecret] = useState('');
  const [amount, setAmount] = useState(0);
  const [isMock, setIsMock] = useState(true);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState('');

  useEffect(() => {
    const initializePaymentIntent = async () => {
      if (cartItems.length === 0) return;
      try {
        const data = await createPaymentIntent(cartItems);
        setClientSecret(data.clientSecret);
        setAmount(data.amount);
        setIsMock(!!data.isMock);
      } catch (err) {
        console.error(err);
        setInitError('Failed to initialize payment gateway.');
      } finally {
        setLoading(false);
      }
    };
    initializePaymentIntent();
  }, [cartItems]);

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center">
        <h2 className="text-xl font-bold">No items to checkout</h2>
        <a href="/products" className="text-indigo-400 hover:underline mt-2">Browse Catalog</a>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (initError) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center">
        <AlertCircle className="h-16 w-16 text-red-500 mb-4 animate-pulse" />
        <h2 className="text-xl font-bold">{initError}</h2>
        <a href="/cart" className="text-indigo-400 hover:underline mt-2">Return to Shopping Cart</a>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight mb-8">Secure Checkout</h1>

        {isMock || !stripePromise ? (
          /* Render Form in Mock Mode without Stripe Providers */
          <MockCheckoutForm clientSecret={clientSecret} amount={amount} />
        ) : (
          /* Render Form with Stripe Elements */
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <StripeCheckoutForm clientSecret={clientSecret} amount={amount} />
          </Elements>
        )}
      </div>
    </div>
  );
};

export default Checkout;
