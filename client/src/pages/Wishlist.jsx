import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { getWishlist, removeFromWishlist } from '../services/wishlistService';
import { formatINR } from '../utils/formatCurrency';

const Wishlist = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadWishlist = async () => {
      try {
        setProducts(await getWishlist());
      } catch (loadError) {
        setError(loadError.response?.data?.message || 'Unable to load your wishlist.');
      } finally {
        setLoading(false);
      }
    };
    loadWishlist();
  }, []);

  const handleRemove = async (productId) => {
    setRemovingId(productId);
    setError('');
    try {
      setProducts(await removeFromWishlist(productId));
    } catch (removeError) {
      setError(removeError.response?.data?.message || 'Unable to remove this item.');
    } finally {
      setRemovingId('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 py-10 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 border-b border-slate-800 pb-5">
          <div className="flex items-center gap-2 text-indigo-300">
            <Heart className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-widest">Saved for later</span>
          </div>
          <h1 className="mt-2 text-3xl font-bold text-white">My wishlist</h1>
          <p className="mt-1 text-sm text-slate-400">{products.length} saved {products.length === 1 ? 'item' : 'items'}</p>
        </div>

        {error && <p role="alert" className="mb-5 rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-sm text-red-200">{error}</p>}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => <div key={item} className="h-80 animate-pulse rounded-lg bg-slate-900" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 px-6 py-16 text-center">
            <ShoppingBag className="mx-auto h-11 w-11 text-slate-500" />
            <h2 className="mt-4 text-lg font-semibold text-white">Your wishlist is empty</h2>
            <p className="mt-1 text-sm text-slate-400">Save items you like and find them here later.</p>
            <Link to="/products" className="mt-5 inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500">
              Explore products
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <article key={product._id} className="overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
                <Link to={`/products/${product._id}`} className="block aspect-square overflow-hidden bg-slate-950">
                  <img
                    src={product.images?.[0]?.startsWith('http') ? product.images[0] : `http://localhost:5000${product.images?.[0] || '/uploads/placeholder.jpg'}`}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    onError={(event) => { event.currentTarget.src = '/uploads/placeholder.jpg'; }}
                  />
                </Link>
                <div className="p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-300">{product.category}</p>
                  <Link to={`/products/${product._id}`} className="mt-1 block font-semibold text-white hover:text-indigo-300">{product.name}</Link>
                  <p className="mt-2 font-bold text-white">{formatINR(product.price)}</p>
                  <div className="mt-4 flex gap-2">
                    <Link to={`/products/${product._id}`} className="flex-1 rounded-md bg-indigo-600 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-indigo-500">View item</Link>
                    <button
                      type="button"
                      onClick={() => handleRemove(product._id)}
                      disabled={removingId === product._id}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="rounded-md border border-slate-700 p-2 text-slate-300 hover:border-red-400 hover:text-red-300 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
