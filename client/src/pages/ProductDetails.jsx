import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProductById, getProductRecommendations, createProductReview } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Star, ShoppingCart, Plus, Minus, CheckCircle, AlertTriangle, ArrowRight, MessageSquare, Heart, X } from 'lucide-react';
import { formatINR } from '../utils/formatCurrency';
import { addToWishlist } from '../services/wishlistService';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  
  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const prodData = await getProductById(id);
        setProduct(prodData);

        const recData = await getProductRecommendations(id);
        setRecommendations(recData || []);
      } catch (err) {
        console.error('Error fetching product details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
    setQuantity(1);
    setReviewSuccess('');
    setReviewError('');
    setComment('');
  }, [id]);

  const handleAddToCart = async () => {
    if (!product || addingToCart) return;

    setAddingToCart(true);
    try {
      const added = await addToCart(product, quantity);
      if (!added) return;

      toast.custom((t) => (
        <div
          role="status"
          aria-live="polite"
          className={`w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl transition-all duration-300 ${
            t.visible ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
          }`}
        >
          <div className="flex items-start gap-3 p-4">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
              <img
                src={product.images?.[0] ? (product.images[0].startsWith('http') ? product.images[0] : `http://localhost:5000${product.images[0]}`) : '/uploads/placeholder.jpg'}
                alt=""
                className="h-full w-full object-cover"
                onError={(event) => { event.currentTarget.style.display = 'none'; }}
              />
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e8f0eb] px-1 text-[10px] font-bold text-[#315b4c]">
                {quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#315b4c]">
                <CheckCircle className="h-4 w-4 shrink-0" />
                Added to your cart
              </div>
              <p className="mt-1 truncate text-sm font-medium text-slate-800">{product.name}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Qty {quantity} · {formatINR(product.price * quantity)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              aria-label="Dismiss cart confirmation"
              className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5">
            <Link
              to="/cart"
              onClick={() => toast.dismiss(t.id)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#315b4c] transition-colors hover:text-[#203f34]"
            >
              View your cart <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ), { duration: 5000, position: 'top-right' });
    } finally {
      setAddingToCart(false);
    }
  };

  const handleSaveProduct = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      await addToWishlist(product._id);
      toast.success('Saved to your wishlist');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save this product');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');
    setSubmittingReview(true);

    try {
      await createProductReview(id, { rating, comment });
      setReviewSuccess('Thank you! Your review was successfully added.');
      setComment('');
      
      // Reload product details to show new review
      const updatedProduct = await getProductById(id);
      setProduct(updatedProduct);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center">
        <AlertTriangle className="h-16 w-16 text-indigo-500 mb-4 animate-bounce" />
        <h2 className="text-xl font-bold">Product Not Found</h2>
        <Link to="/products" className="text-indigo-400 hover:underline mt-2">Back to Catalog</Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Product Display Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-slate-900 border border-slate-850 p-6 md:p-10 rounded-3xl mb-16">
          {/* Gallery */}
          <div className="product-detail-3d-stage aspect-square bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center">
            <img
              src={product.images?.[0] ? (product.images[0].startsWith('http') ? product.images[0] : `http://localhost:5000${product.images[0]}`) : '/uploads/placeholder.jpg'}
              alt={product.name}
              className="product-detail-3d-image w-full h-full object-cover"
              onError={(e) => { e.target.src = '/uploads/placeholder.jpg'; }}
            />
          </div>

          {/* Details Content */}
          <div className="flex flex-col justify-between">
            <div>
              <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">{product.category}</span>
              <h1 className="text-3xl font-extrabold text-white mt-1 mb-3">{product.name}</h1>
              
              {/* Ratings */}
              <div className="flex items-center space-x-2 mb-6">
                <div className="flex items-center text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        product.rating >= star ? 'fill-current' : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-slate-400 text-xs font-medium">({product.numReviews} customer reviews)</span>
              </div>

              {/* Price */}
              <p className="text-3xl font-extrabold text-indigo-300 mb-6">{formatINR(product.price)}</p>

              {/* Description */}
              <p className="text-slate-350 text-sm leading-relaxed mb-6">{product.description}</p>

              {/* Status */}
              <div className="mb-6 flex items-center space-x-2 text-sm font-semibold">
                {product.stock > 0 ? (
                  <span className="text-emerald-450 flex items-center space-x-1">
                    <CheckCircle className="h-4 w-4" />
                    <span>In Stock ({product.stock} items left)</span>
                  </span>
                ) : (
                  <span className="text-red-400 flex items-center space-x-1">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Out of Stock</span>
                  </span>
                )}
              </div>
            </div>

            {/* Add to Cart Actions */}
            {product.stock > 0 && (
              <div className="pt-6 border-t border-slate-800">
                <div className="flex items-center space-x-4 mb-4">
                  <span className="text-slate-400 text-sm">Qty:</span>
                  <div className="flex items-center bg-slate-950 border border-slate-850 rounded-lg">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2 text-slate-450 hover:text-white"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="px-4 text-white font-bold text-sm w-12 text-center">{quantity}</span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      className="p-2 text-slate-450 hover:text-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAddToCart}
                    disabled={addingToCart}
                    className="flex-1 bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center space-x-2 transition-colors disabled:cursor-wait disabled:opacity-70"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    <span>{addingToCart ? 'Adding to cart...' : 'Add to Shopping Cart'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveProduct}
                    aria-label="Save product to wishlist"
                    title="Save to wishlist"
                    className="rounded-xl border border-slate-700 px-4 text-slate-200 transition-colors hover:border-pink-400 hover:text-pink-300"
                  >
                    <Heart className="h-5 w-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI Recommendations List */}
        {recommendations.length > 0 && (
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-white mb-6 tracking-tight flex items-center space-x-2">
              <span className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400">✨</span>
              <span>You May Also Like</span>
            </h2>
            <div className="flex space-x-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-slate-950">
              {recommendations.map((rec) => (
                <div
                  key={rec._id}
                  className="product-card-3d flex-shrink-0 w-64 bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden group hover:border-slate-700/80 transition-all flex flex-col"
                >
                  <div className="aspect-square bg-slate-950 overflow-hidden relative">
                    <img
                      src={rec.images?.[0] ? (rec.images[0].startsWith('http') ? rec.images[0] : `http://localhost:5000${rec.images[0]}`) : '/uploads/placeholder.jpg'}
                      alt={rec.name}
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                      onError={(e) => { e.target.src = '/uploads/placeholder.jpg'; }}
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{rec.category}</span>
                      <Link to={`/products/${rec._id}`} className="block mt-0.5">
                        <h4 className="font-bold text-white text-xs line-clamp-1 group-hover:text-indigo-400 transition-colors">
                          {rec.name}
                        </h4>
                      </Link>
                    </div>
                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-850">
                      <span className="text-indigo-300 font-extrabold text-sm">{formatINR(rec.price)}</span>
                      <Link
                        to={`/products/${rec._id}`}
                        className="text-[10px] bg-slate-800 hover:bg-indigo-600 text-white font-bold px-2 py-1 rounded transition-colors"
                      >
                        Explore
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Customer Reviews Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 bg-slate-900 border border-slate-850 p-6 md:p-10 rounded-3xl">
          {/* Reviews list */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-indigo-400" />
              <span>Reviews ({product.reviews?.length || 0})</span>
            </h2>

            {(!product.reviews || product.reviews.length === 0) ? (
              <p className="text-slate-500 text-sm">No reviews yet for this product. Be the first to share your experience!</p>
            ) : (
              <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4 scrollbar-thin">
                {product.reviews.map((rev) => (
                  <div key={rev._id} className="border-b border-slate-800 pb-4">
                    <div className="flex justify-between items-center">
                      <p className="font-semibold text-white text-sm">{rev.name}</p>
                      <span className="text-[10px] text-slate-500">{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center text-amber-400 my-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3 w-3 ${
                            rev.rating >= star ? 'fill-current' : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-slate-350 text-xs leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Review Form */}
          <div className="lg:col-span-1">
            <div className="bg-slate-950 p-6 border border-slate-850 rounded-2xl">
              <h3 className="font-bold text-white text-base mb-4">Write a Review</h3>

              {reviewSuccess && (
                <div className="mb-4 bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 px-3 py-2 rounded-lg text-xs">
                  {reviewSuccess}
                </div>
              )}
              {reviewError && (
                <div className="mb-4 bg-red-950/45 border border-red-500/45 text-red-300 px-3 py-2 rounded-lg text-xs">
                  {reviewError}
                </div>
              )}

              {isAuthenticated ? (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">Rating</label>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg text-slate-100 text-xs p-2 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="5">5 - Excellent</option>
                      <option value="4">4 - Good</option>
                      <option value="3">3 - Average</option>
                      <option value="2">2 - Fair</option>
                      <option value="1">1 - Poor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">Comment</label>
                    <textarea
                      rows="4"
                      required
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your thoughts about this product..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg text-slate-100 text-xs p-2.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-2 rounded-lg text-xs transition-colors"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <div className="text-center py-4">
                  <p className="text-xs text-slate-450 mb-3">You must be logged in to post a product review.</p>
                  <Link
                    to="/login"
                    className="inline-block bg-slate-800 hover:bg-indigo-600 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors border border-slate-700"
                  >
                    Log In Now
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProductDetails;
