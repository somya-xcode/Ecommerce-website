import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { getProducts } from '../services/productService';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, Star, Heart } from 'lucide-react';
import { formatINR } from '../utils/formatCurrency';
import { useAuth } from '../context/AuthContext';
import { addToWishlist } from '../services/wishlistService';
import { toast } from 'react-hot-toast';
import { SHOP_CATEGORIES } from '../constants/shopCategories';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Filter States initialized from query params
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const handleSaveProduct = async (product) => {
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

  const categories = ['All', ...SHOP_CATEGORIES];

  // Sync state with URL search params changes
  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setCategory(searchParams.get('category') || 'All');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setSort(searchParams.get('sort') || 'newest');
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  // Fetch products when query states change
  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      try {
        const queryParams = {
          page,
          limit: 8,
          sort,
        };

        if (search) queryParams.search = search;
        if (category && category !== 'All') queryParams.category = category;
        if (minPrice) queryParams.minPrice = minPrice;
        if (maxPrice) queryParams.maxPrice = maxPrice;

        const data = await getProducts(queryParams);
        setProducts(data.products || []);
        setPages(data.pages || 1);
        setTotal(data.total || 0);
      } catch (err) {
        console.error('Error fetching catalog:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, [category, search, minPrice, maxPrice, sort, page]);

  // Helper to push filters to URL search params
  const updateUrlParams = (newParams) => {
    const nextParams = new URLSearchParams(searchParams);
    
    // Set or delete key value pairs
    Object.entries(newParams).forEach(([key, val]) => {
      if (val === null || val === undefined || val === '' || val === 'All') {
        nextParams.delete(key);
      } else {
        nextParams.set(key, val);
      }
    });
    
    // Always reset page to 1 on filter changes
    if (!newParams.page) {
      nextParams.delete('page');
    }

    setSearchParams(nextParams);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateUrlParams({ search });
  };

  const handlePriceFilterSubmit = (e) => {
    e.preventDefault();
    updateUrlParams({ minPrice, maxPrice });
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Title & Stats */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-800 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Product Catalog</h1>
            <p className="text-slate-400 text-sm mt-1">Showing {total} premium items</p>
          </div>
          
          {/* Sorting Dropdown */}
          <div className="mt-4 md:mt-0 flex items-center space-x-2">
            <span className="text-slate-400 text-sm">Sort By:</span>
            <select
              value={sort}
              onChange={(e) => updateUrlParams({ sort: e.target.value })}
              className="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-lg text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="newest">Newest Arrival</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
              <option value="popularity">Top Rated</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
                <h3 className="font-bold text-white flex items-center space-x-2">
                  <SlidersHorizontal className="h-4 w-4 text-indigo-400" />
                  <span>Filters</span>
                </h3>
                <button
                  onClick={handleClearFilters}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                >
                  Clear All
                </button>
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-white mb-2.5">Category</h4>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => updateUrlParams({ category: cat })}
                      className={`block w-full text-left text-sm py-1 px-2 rounded-lg transition-all ${
                        category === cat
                          ? 'bg-indigo-650 text-white font-semibold'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Filter Form */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-white mb-2.5">Price Range (₹)</h4>
                <form onSubmit={handlePriceFilterSubmit} className="flex items-center space-x-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                  <span className="text-slate-500 text-xs">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-2.5 py-2 rounded-lg transition-colors"
                  >
                    Go
                  </button>
                </form>
              </div>

              {/* Keyword Search form */}
              <div>
                <h4 className="text-sm font-semibold text-white mb-2.5">Keyword Search</h4>
                <form onSubmit={handleSearchSubmit} className="relative">
                  <input
                    type="text"
                    placeholder="Search name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs pl-8 pr-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                </form>
              </div>
            </div>
          </div>

          {/* Product Grid & Pagination */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-slate-900 border border-slate-850 rounded-2xl h-80 animate-pulse"></div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-slate-900 border border-slate-850 rounded-2xl p-12 text-center">
                <h3 className="text-lg font-semibold text-white">No products found</h3>
                <p className="text-slate-400 text-sm mt-1">Try modifying your filter settings or search terms.</p>
                <button
                  onClick={handleClearFilters}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-5 py-2 rounded-full mt-4 transition-colors"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <>
                {/* Catalog Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <div
                      key={product._id}
                      className="product-card-3d bg-slate-900 border border-slate-850/80 rounded-2xl overflow-hidden group hover:border-indigo-500/40 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-300 flex flex-col"
                    >
                      {/* Image */}
                      <div className="relative aspect-square overflow-hidden bg-slate-950">
                        <img
                          src={product.images?.[0] ? (product.images[0].startsWith('http') ? product.images[0] : `http://localhost:5000${product.images[0]}`) : '/uploads/placeholder.jpg'}
                          alt={product.name}
                          className="product-card-3d-image w-full h-full object-cover object-center transition-transform duration-700 ease-out"
                          onError={(e) => { e.target.src = '/uploads/placeholder.jpg'; }}
                        />

                        <button
                          type="button"
                          onClick={() => handleSaveProduct(product)}
                          aria-label={`Add ${product.name} to wishlist`}
                          className="absolute right-3 top-3 rounded-full border border-slate-700 bg-slate-950/85 p-2 text-slate-200 transition-colors hover:border-pink-400 hover:text-pink-300"
                        >
                          <Heart className="h-4 w-4" />
                        </button>
                        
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

                      {/* Content */}
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{product.category}</span>
                        </div>
                        <Link to={`/products/${product._id}`} className="mt-1 block">
                          <h3 className="font-bold text-white text-sm line-clamp-1 group-hover:text-indigo-400 transition-colors">
                            {product.name}
                          </h3>
                        </Link>
                        <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 flex-1 leading-relaxed">{product.description}</p>
                        <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-850">
                          <span className="text-indigo-300 font-extrabold text-base">{formatINR(product.price)}</span>
                          <Link
                            to={`/products/${product._id}`}
                            className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-lg transition-colors"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination Controls */}
                {pages > 1 && (
                  <div className="mt-12 flex justify-center items-center space-x-4">
                    <button
                      disabled={page === 1}
                      onClick={() => updateUrlParams({ page: page - 1 })}
                      className="p-2 border border-slate-700 bg-slate-900 rounded-lg text-slate-350 hover:text-white hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <span className="text-slate-455 text-sm">
                      Page <strong className="text-white">{page}</strong> of <strong className="text-white">{pages}</strong>
                    </span>
                    <button
                      disabled={page === pages}
                      onClick={() => updateUrlParams({ page: page + 1 })}
                      className="p-2 border border-slate-700 bg-slate-900 rounded-lg text-slate-350 hover:text-white hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;
