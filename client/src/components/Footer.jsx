import React from 'react';
import { ShoppingBag } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 text-slate-400 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Slogan */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 text-xl font-bold tracking-wider text-indigo-400 mb-4">
              <ShoppingBag className="h-6 w-6 text-indigo-500" />
              <span>AURA SHOP</span>
            </div>
            <p className="text-sm max-w-sm text-slate-500">
              Your one-stop premium boutique for cutting-edge electronics, streetwear fashion, and state of the art accessories.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Navigation</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/" className="hover:text-indigo-400 transition-colors">Home</a>
              </li>
              <li>
                <a href="/products" className="hover:text-indigo-400 transition-colors">Shop Catalog</a>
              </li>
              <li>
                <a href="/cart" className="hover:text-indigo-400 transition-colors">Shopping Cart</a>
              </li>
            </ul>
          </div>

          {/* Technology Stack Info */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Stack Details</h3>
            <p className="text-sm text-slate-500">
              Built using Node.js, Express.js, MongoDB, React, Vite, and styled with Tailwind CSS v4. Payments secured by Stripe.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-900 mt-8 pt-8 text-center text-xs text-slate-600 flex flex-col md:flex-row items-center justify-between">
          <p>&copy; {new Date().getFullYear()} Aura Shop Inc. All rights reserved.</p>
          <div className="flex space-x-4 mt-2 md:mt-0">
            <span className="hover:text-slate-500 cursor-pointer">Privacy Policy</span>
            <span>&bull;</span>
            <span className="hover:text-slate-500 cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
