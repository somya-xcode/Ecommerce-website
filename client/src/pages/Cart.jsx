import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, ArrowRight, Minus, Plus, ShoppingBag, ShoppingCart } from 'lucide-react';
import { formatINR } from '../utils/formatCurrency';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, cartCount } = useCart();
  const navigate = useNavigate();

  const handleCheckoutRedirect = () => {
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="bg-slate-950 min-h-screen text-slate-100 flex flex-col items-center justify-center py-20">
        <div className="p-4 bg-indigo-500/10 rounded-full mb-6">
          <ShoppingCart className="h-16 w-16 text-indigo-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Your cart is empty</h2>
        <p className="text-slate-450 text-sm max-w-sm text-center mb-6">
          Looks like you haven't added any products to your shopping cart yet. Browse our products to find your favorite gears!
        </p>
        <Link
          to="/products"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-full transition-colors flex items-center space-x-2"
        >
          <span>Go Shopping</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart List */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.product}
                className="bg-slate-900 border border-slate-850 p-4 md:p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Product Meta */}
                <div className="flex items-center space-x-4">
                  <div className="h-20 w-20 bg-slate-950 border border-slate-800 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={item.image?.startsWith('http') ? item.image : `http://localhost:5000${item.image || '/uploads/placeholder.jpg'}`}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = '/uploads/placeholder.jpg'; }}
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm line-clamp-1">{item.name}</h3>
                    <p className="text-xs text-indigo-400 mt-0.5 font-semibold">{formatINR(item.price)}</p>
                  </div>
                </div>

                {/* Quantities & Deletions */}
                <div className="flex items-center justify-between md:justify-end gap-6 md:gap-10 border-t border-slate-850 pt-4 md:border-0 md:pt-0">
                  {/* Quantity adjustments */}
                  <div className="flex items-center bg-slate-950 border border-slate-850 rounded-lg">
                    <button
                      onClick={() => updateQuantity(item.product, item.quantity - 1)}
                      className="p-1.5 text-slate-400 hover:text-white"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-3 text-white font-bold text-xs w-8 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product, item.quantity + 1)}
                      className="p-1.5 text-slate-400 hover:text-white"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Pricing */}
                  <div className="text-right">
                    <p className="font-extrabold text-white text-sm">{formatINR(item.price * item.quantity)}</p>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item.product)}
                    className="p-1 text-red-400 hover:text-red-300 hover:bg-slate-800 rounded-md transition-colors"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Cart Order Summary Card */}
          <div className="lg:col-span-1">
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl sticky top-24">
              <h3 className="font-bold text-white text-lg mb-6 border-b border-slate-800 pb-2.5">Order Summary</h3>

              <div className="space-y-4 text-sm mb-6">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal ({cartCount} items)</span>
                  <span className="text-slate-100 font-semibold">{formatINR(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Shipping Cost</span>
                  <span className="text-slate-100 font-semibold">
                    {cartTotal >= 999 ? 'FREE' : formatINR(99)}
                  </span>
                </div>
                <div className="border-t border-slate-800 pt-4 flex justify-between font-bold text-base text-white">
                  <span>Total Cost</span>
                  <span className="text-indigo-350">{formatINR(cartTotal + (cartTotal >= 999 ? 0 : 99))}</span>
                </div>
              </div>

              <button
                onClick={handleCheckoutRedirect}
                className="w-full bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-3 rounded-xl flex items-center justify-center space-x-2 transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="mt-4 text-center">
                <Link to="/products" className="text-xs text-indigo-400 hover:underline">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
