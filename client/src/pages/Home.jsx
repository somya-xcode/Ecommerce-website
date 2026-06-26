import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/productService';
import { ArrowRight, Laptop, Shirt, Sparkles, ShieldCheck, Truck, RotateCcw, Star } from 'lucide-react';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await getProducts({ limit: 4 });
        setFeaturedProducts(data.products || []);
      } catch (err) {
        console.error('Failed to load featured products', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const categories = [
    { name: 'Electronics', icon: Laptop, color: 'from-blue-500/20 to-indigo-500/20', border: 'border-blue-500/30', text: 'text-blue-400' },
    { name: 'Clothing', icon: Shirt, color: 'from-pink-500/20 to-rose-500/20', border: 'border-pink-500/30', text: 'text-pink-400' },
    { name: 'Accessories', icon: Sparkles, color: 'from-amber-500/20 to-orange-500/20', border: 'border-amber-500/30', text: 'text-amber-400' }
  ];

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 pb-16">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-slate-900 border-b border-slate-800/80 py-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.15),transparent_50%)]"></div>
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 mb-6">
            Introducing Aura Summer Collection
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6">
            Elevate Your Style. <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Define Your Standard.
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-slate-400 mb-8">
            Experience handpicked, premium gear designed with a minimalist aesthetic and maximum utility. Discover future-proof tech and refined fashion.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to="/products"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3 rounded-full flex items-center space-x-2 transition-all transform hover:-translate-y-0.5 shadow-lg shadow-indigo-500/20"
            >
              <span>Shop Collection</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Feature Badges */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-indigo-500/10 rounded-xl">
              <Truck className="h-6 w-6 text-indigo-400" />
            </div>
            <div>
              <h4 className="font-semibold text-white">Free Express Shipping</h4>
              <p className="text-xs text-slate-500 mt-0.5">Complimentary express shipping on orders over $150</p>
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-emerald-500/10 rounded-xl">
              <ShieldCheck className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <h4 className="font-semibold text-white">Secure Checkout</h4>
              <p className="text-xs text-slate-500 mt-0.5">Stripe-backed industry leading 256-bit encryption</p>
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-pink-500/10 rounded-xl">
              <RotateCcw className="h-6 w-6 text-pink-400" />
            </div>
            <div>
              <h4 className="font-semibold text-white">Easy Returns</h4>
              <p className="text-xs text-slate-500 mt-0.5">No questions asked 30-day product return policy</p>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <h2 className="text-2xl font-bold text-white mb-8 tracking-tight">Browse Categories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {categories.map((cat) => {
            const IconComponent = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/products?category=${cat.name}`}
                className={`relative overflow-hidden bg-gradient-to-br ${cat.color} border ${cat.border} p-8 rounded-3xl group hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{cat.name}</h3>
                    <span className={`text-sm ${cat.text} group-hover:underline flex items-center space-x-1`}>
                      <span>Explore</span>
                      <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                  <IconComponent className={`h-12 w-12 ${cat.text} opacity-80 group-hover:scale-110 transition-transform`} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Featured Products */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-white tracking-tight">Featured Products</h2>
          <Link to="/products" className="text-indigo-400 hover:text-indigo-300 text-sm font-medium flex items-center space-x-1">
            <span>View All</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-slate-900 border border-slate-850 rounded-2xl h-80 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <div
                key={product._id}
                className="bg-slate-900 border border-slate-850/80 rounded-2xl overflow-hidden group hover:border-indigo-500/40 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-300 flex flex-col transform hover:-translate-y-1"
              >
                {/* Product Image */}
                <div className="relative aspect-square overflow-hidden bg-slate-950">
                  <img
                    src={product.images?.[0] ? (product.images[0].startsWith('http') ? product.images[0] : `http://localhost:5000${product.images[0]}`) : '/uploads/placeholder.jpg'}
                    alt={product.name}
                    className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700 ease-out"
                    onError={(e) => { e.target.src = '/uploads/placeholder.jpg'; }}
                  />
                  
                  {/* Rating Badge Overlay (Myntra-style) */}
                  {product.rating > 0 && (
                    <span className="absolute bottom-3 left-3 bg-slate-950/75 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-100 flex items-center space-x-1 border border-slate-850">
                      <Star className="h-3 w-3 text-amber-450 fill-current" />
                      <span>{product.rating}</span>
                      <span className="text-slate-500">|</span>
                      <span>{product.numReviews}</span>
                    </span>
                  )}

                  {product.stock === 0 && (
                    <span className="absolute top-3 left-3 bg-red-655/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* Product Detail */}
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{product.category}</span>
                  <Link to={`/products/${product._id}`} className="mt-1 block">
                    <h3 className="font-bold text-white text-sm line-clamp-1 group-hover:text-indigo-400 transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 flex-1 leading-relaxed">{product.description}</p>
                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-850">
                    <span className="text-indigo-300 font-extrabold text-base">${product.price.toFixed(2)}</span>
                    <Link
                      to={`/products/${product._id}`}
                      className="text-xs bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-200 font-bold px-3 py-1.5 rounded-lg transition-colors border border-slate-750 hover:border-indigo-650"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
