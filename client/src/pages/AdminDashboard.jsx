import React, { useEffect, useState } from 'react';
import { getAdminStats, getAdminOrders, updateOrderStatus } from '../services/orderService';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../services/productService';
import { toast } from 'react-hot-toast';
import { formatINR } from '../utils/formatCurrency';
import {
  TrendingUp,
  Package,
  ShoppingBag,
  DollarSign,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  Truck,
  X,
  FileSpreadsheet
} from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('stats');
  
  // Stats States
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Products CRUD States
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Electronics',
    stock: '',
    tags: '',
    imageUrl: '', // fallback to let them type image URL
  });
  const [imageFiles, setImageFiles] = useState(null);
  const [submittingProduct, setSubmittingProduct] = useState(false);

  // Orders Management States
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const data = await getAdminStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch admin stats:', err);
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchProductsList = async () => {
    setProductsLoading(true);
    try {
      const data = await getProducts({ limit: 100 }); // fetch up to 100 products for simplicity
      setProducts(data.products || []);
    } catch (err) {
      console.error('Failed to fetch products list:', err);
    } finally {
      setProductsLoading(false);
    }
  };

  const fetchOrdersList = async () => {
    setOrdersLoading(true);
    try {
      const data = await getAdminOrders();
      setOrders(data || []);
    } catch (err) {
      console.error('Failed to fetch orders list:', err);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Fetch data on tab change
  useEffect(() => {
    if (activeTab === 'stats') {
      fetchStats();
    } else if (activeTab === 'products') {
      fetchProductsList();
    } else if (activeTab === 'orders') {
      fetchOrdersList();
    }
  }, [activeTab]);

  // Product CRUD Handlers
  const handleProductDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        toast.success('Product successfully deleted');
        fetchProductsList();
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete product');
      }
    }
  };

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      description: '',
      price: '',
      category: 'Electronics',
      stock: '',
      tags: '',
      imageUrl: '',
    });
    setImageFiles(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditModal = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      description: prod.description,
      price: prod.price,
      category: prod.category,
      stock: prod.stock,
      tags: prod.tags?.join(', ') || '',
      imageUrl: prod.images?.[0] || '',
    });
    setImageFiles(null);
    setIsProductModalOpen(true);
  };

  const handleProductFormSubmit = async (e) => {
    e.preventDefault();
    setSubmittingProduct(true);

    try {
      // Build FormData for multipart upload
      const formData = new FormData();
      formData.append('name', productForm.name);
      formData.append('description', productForm.description);
      formData.append('price', productForm.price);
      formData.append('category', productForm.category);
      formData.append('stock', productForm.stock);
      formData.append('tags', productForm.tags);

      if (imageFiles && imageFiles.length > 0) {
        for (let i = 0; i < imageFiles.length; i++) {
          formData.append('images', imageFiles[i]);
        }
      } else if (productForm.imageUrl) {
        formData.append('images', productForm.imageUrl);
      }

      if (editingProduct) {
        await updateProduct(editingProduct._id, formData);
        toast.success('Product successfully updated!');
      } else {
        await createProduct(formData);
        toast.success('Product successfully created!');
      }

      setIsProductModalOpen(false);
      fetchProductsList();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to save product details.');
    } finally {
      setSubmittingProduct(false);
    }
  };

  // Order status handler
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success(`Order status updated to ${newStatus}`);
      fetchOrdersList();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="mb-8 border-b border-slate-800 pb-5">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Admin Console</h1>
          <p className="text-slate-400 text-sm mt-1">Manage shop products catalog, inventories, and client sales tracking.</p>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-850 mb-8 space-x-6 text-sm font-semibold">
          <button
            onClick={() => setActiveTab('stats')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'stats' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-450 hover:text-white'
            }`}
          >
            Metrics & Overview
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'products' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-450 hover:text-white'
            }`}
          >
            Products Inventory
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'orders' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-450 hover:text-white'
            }`}
          >
            Order Shipments
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === 'stats' && (
          <div>
            {statsLoading ? (
              <div className="h-60 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
              </div>
            ) : stats ? (
              <div className="space-y-10">
                {/* Scorecards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="text-slate-450 text-xs font-semibold uppercase">Total Revenue</span>
                      <h3 className="text-2xl font-extrabold text-white mt-1">{formatINR(stats.totalRevenue)}</h3>
                    </div>
                    <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                      <DollarSign className="h-6 w-6" />
                    </div>
                  </div>
                  <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="text-slate-455 text-xs font-semibold uppercase">Orders Completed</span>
                      <h3 className="text-2xl font-extrabold text-white mt-1">{stats.totalOrders}</h3>
                    </div>
                    <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                      <ShoppingBag className="h-6 w-6" />
                    </div>
                  </div>
                  <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="text-slate-450 text-xs font-semibold uppercase">Active Products</span>
                      <h3 className="text-2xl font-extrabold text-white mt-1">{stats.totalProducts}</h3>
                    </div>
                    <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                      <Package className="h-6 w-6" />
                    </div>
                  </div>
                  <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="text-slate-450 text-xs font-semibold uppercase">Sales Growth</span>
                      <h3 className="text-2xl font-extrabold text-white mt-1">+12.4%</h3>
                    </div>
                    <div className="p-3 bg-pink-500/10 rounded-xl text-pink-400">
                      <TrendingUp className="h-6 w-6" />
                    </div>
                  </div>
                </div>

                {/* Recent orders */}
                <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white mb-6">Recent Sales Transactions</h3>
                  {stats.recentOrders?.length === 0 ? (
                    <p className="text-slate-500 text-sm">No sales logs found.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-800 text-left text-xs md:text-sm">
                        <thead className="text-slate-450">
                          <tr>
                            <th className="py-3 px-4">Order ID</th>
                            <th className="py-3 px-4">Customer</th>
                            <th className="py-3 px-4">Total Amount</th>
                            <th className="py-3 px-4">Payment</th>
                            <th className="py-3 px-4">Delivery</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-805 text-slate-300">
                          {stats.recentOrders.map((ord) => (
                            <tr key={ord._id}>
                              <td className="py-3 px-4 font-mono text-[10px] text-indigo-400">{ord._id}</td>
                              <td className="py-3 px-4">{ord.user?.name || 'Customer'}</td>
                              <td className="py-3 px-4 font-bold text-white">{formatINR(ord.totalAmount)}</td>
                              <td className="py-3 px-4">
                                <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400">
                                  {ord.paymentStatus}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-400">
                                  {ord.orderStatus}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-slate-500">Failed to load statistics.</p>
            )}
          </div>
        )}

        {activeTab === 'products' && (
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white">Product Catalog Inventory</h3>
              <button
                onClick={handleOpenAddModal}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center space-x-1 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </button>
            </div>

            {productsLoading ? (
              <div className="h-40 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
              </div>
            ) : products.length === 0 ? (
              <p className="text-slate-550 text-center py-8">No inventory items. Click "Add Product" to seed inventory.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-800 text-left text-xs md:text-sm">
                  <thead className="text-slate-450 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Stock</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-805 text-slate-300">
                    {products.map((prod) => (
                      <tr key={prod._id} className="hover:bg-slate-850/50">
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-3">
                            <img
                              src={prod.images?.[0] ? (prod.images[0].startsWith('http') ? prod.images[0] : `http://localhost:5000${prod.images[0]}`) : '/uploads/placeholder.jpg'}
                              alt=""
                              className="h-10 w-10 object-cover rounded-lg bg-slate-950 border border-slate-800"
                              onError={(e) => { e.target.src = '/uploads/placeholder.jpg'; }}
                            />
                            <span className="font-bold text-white line-clamp-1">{prod.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">{prod.category}</td>
                        <td className="py-3 px-4 font-bold text-indigo-300">{formatINR(prod.price)}</td>
                        <td className="py-3 px-4 font-semibold">{prod.stock} items</td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex justify-end space-x-3">
                            <button
                              onClick={() => handleOpenEditModal(prod)}
                              className="p-1 text-slate-400 hover:text-white transition-colors"
                            >
                              <Edit2 className="h-4.5 w-4.5" />
                            </button>
                            <button
                              onClick={() => handleProductDelete(prod._id)}
                              className="p-1 text-red-400 hover:text-red-300 transition-colors"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-6">Client Order Shipments</h3>
            {ordersLoading ? (
              <div className="h-40 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
              </div>
            ) : orders.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No order requests currently in queue.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-800 text-left text-xs md:text-sm">
                  <thead className="text-slate-400 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Grand Total</th>
                      <th className="py-3 px-4">Delivery Status</th>
                      <th className="py-3 px-4 text-right">Dispatch Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-805 text-slate-300">
                    {orders.map((ord) => (
                      <tr key={ord._id} className="hover:bg-slate-850/50">
                        <td className="py-3 px-4 font-mono text-[10px] text-indigo-400">{ord._id}</td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-semibold text-white">{ord.user?.name || 'Customer'}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">{ord.user?.email || 'N/A'}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-extrabold text-white">{formatINR(ord.totalAmount)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              ord.orderStatus === 'delivered'
                                ? 'bg-indigo-500/15 text-indigo-400'
                                : ord.orderStatus === 'shipped'
                                ? 'bg-blue-500/15 text-blue-400'
                                : 'bg-amber-500/15 text-amber-400'
                            }`}
                          >
                            {ord.orderStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <select
                            value={ord.orderStatus}
                            onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                            className="bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs px-2.5 py-1 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="placed">Order placed</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="out-for-delivery">Out for delivery</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="returned">Returned</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Modal: Add/Edit Product */}
        {isProductModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 relative">
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white"
              >
                <X className="h-6 w-6" />
              </button>

              <h3 className="font-extrabold text-white text-lg mb-6 border-b border-slate-850 pb-2.5">
                {editingProduct ? 'Edit Inventory Product' : 'Add New Product'}
              </h3>

              <form onSubmit={handleProductFormSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-450 mb-1">Product Name</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    placeholder="e.g. Smart Watch"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-450 mb-1">Description</label>
                  <textarea
                    rows="3"
                    required
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    placeholder="Describe details and capabilities..."
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-450 mb-1">Price (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                      placeholder="99.99"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-455 mb-1">Stock Level</label>
                    <input
                      type="number"
                      required
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                      placeholder="15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-450 mb-1">Category</label>
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Electronics">Electronics</option>
                      <option value="Clothing">Clothing</option>
                      <option value="Accessories">Accessories</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-450 mb-1">Tags (comma separated)</label>
                    <input
                      type="text"
                      value={productForm.tags}
                      onChange={(e) => setProductForm({ ...productForm, tags: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                      placeholder="audio, travel, wireless"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-455 mb-1">Product Image Files</label>
                  <input
                    type="file"
                    multiple
                    onChange={(e) => setImageFiles(e.target.files)}
                    className="w-full bg-slate-950 border border-slate-750 text-slate-455 text-xs px-3 py-2 rounded-lg focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Or provide a direct image URL below if no file upload is needed.</p>
                </div>

                <div>
                  <input
                    type="text"
                    value={productForm.imageUrl}
                    onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-750 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    placeholder="http://example.com/image.jpg"
                  />
                </div>

                <div className="pt-4 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsProductModalOpen(false)}
                    className="border border-slate-750 hover:bg-slate-800 text-slate-350 px-4 py-2 rounded-lg text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingProduct}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1"
                  >
                    {submittingProduct ? 'Saving...' : 'Save Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
