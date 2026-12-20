import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  adminLogin,
  createAdminProduct,
  deleteAdminMessage,
  deleteAdminProduct,
  fetchAdminMessages,
  fetchAdminMetrics,
  fetchAdminOrders,
  fetchAdminProducts,
  fetchAdminSubscribers,
  getAdminToken,
  setAdminToken,
  updateAdminOrderReturn,
  updateAdminOrderStatus,
  updateAdminProduct,
  type AdminMessage,
  type AdminMetrics,
  type AdminSubscriber,
} from '../lib/api';
import type { CategoryId, CategoryItem, OrderRecord, Product } from '../types/store';

interface OwnerDashboardProps {
  onBackToStore: () => void;
  onRefreshCatalog?: () => void;
  onSelectProduct?: (product: Product) => void;
}

type DashboardTab = 'orders' | 'products' | 'add-product' | 'messages' | 'subscribers';

const DEFAULT_METRICS: AdminMetrics = {
  totalRevenue: 0,
  totalOrders: 0,
  activeOrders: 0,
  deliveredOrders: 0,
  cancelledOrders: 0,
  returnedOrders: 0,
  totalCustomers: 0,
  totalProducts: 11,
  totalSubscribers: 0,
  totalMessages: 0,
  averageOrderValue: 0,
};

const CATEGORIES: Array<{ id: CategoryId; label: string }> = [
  { id: 'skincare', label: 'Skincare' },
  { id: 'haircare', label: 'Haircare' },
  { id: 'makeup', label: 'Makeup' },
  { id: 'bodycare', label: 'Bodycare' },
  { id: 'essentials', label: 'Essentials' },
];

const PRESET_PRODUCT_IMAGES = [
  {
    label: 'Facial Serum Dropper Bottle',
    url: 'https://res.cloudinary.com/jn4npnn4/image/upload/v1797516463/Minimalist_10_Niacinamide_Serum___Affordable_Skincare_Find.jpg',
  },
  {
    label: 'Botanical Hair Oil',
    url: 'https://res.cloudinary.com/jn4npnn4/image/upload/v1797515654/Soulflower_Rosemary_Essential_Oil_for_Hair_Growth.jpg',
  },
  {
    label: 'Hydrating Gel Cream Jar',
    url: 'https://res.cloudinary.com/jn4npnn4/image/upload/v1797515654/Anti-Aging_Firming_Power__medicube_NAD_EGF_Serum.jpg',
  },
  {
    label: 'Luxury Foundation Bottle',
    url: 'https://res.cloudinary.com/jn4npnn4/image/upload/v1797515654/Maybelline_Fit_Me_Matte___Poreless_Liquid_Foundation.jpg',
  },
  {
    label: 'Velvet Body Cleanser Bottle',
    url: 'https://res.cloudinary.com/jn4npnn4/image/upload/v1797515654/Chemist_at_Play_Hydrating_Body_Wash_Review.jpg',
  },
];

export function OwnerDashboard({ onBackToStore, onRefreshCatalog }: OwnerDashboardProps) {
  // Authentication & Session
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => Boolean(getAdminToken()));
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Active View Tab
  const [activeTab, setActiveTab] = useState<DashboardTab>('orders');
  const [loading, setLoading] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Data States
  const [metrics, setMetrics] = useState<AdminMetrics>(DEFAULT_METRICS);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [subscribers, setSubscribers] = useState<AdminSubscriber[]>([]);

  // Orders Tab Filters
  const [orderFilter, setOrderFilter] = useState<'all' | 'active' | 'delivered' | 'issues'>('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');

  // Products Tab Filters & Editing
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // New Product Form State
  const [newProdName, setNewProdName] = useState('');
  const [newProdShortName, setNewProdShortName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<CategoryId>('skincare');
  const [newProdPrice, setNewProdPrice] = useState<number>(750);
  const [newProdOriginalPrice, setNewProdOriginalPrice] = useState<number | undefined>(999);
  const [newProdImage, setNewProdImage] = useState(PRESET_PRODUCT_IMAGES[0].url);
  const [newProdBadge, setNewProdBadge] = useState<string>('New Arrival');
  const [newProdShortDesc, setNewProdShortDesc] = useState('');
  const [newProdFullDesc, setNewProdFullDesc] = useState('');
  const [newProdHowToUse, setNewProdHowToUse] = useState('Apply gently onto clean skin morning and evening.');
  const [newProdVariantLabel, setNewProdVariantLabel] = useState('30 ml');
  const [submittingProduct, setSubmittingProduct] = useState(false);

  // Toast Helper
  const showNotice = useCallback((msg: string) => {
    setActionNotice(msg);
    const timer = setTimeout(() => setActionNotice(null), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Load Dashboard Data
  const loadDashboardData = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const [metricsRes, ordersRes, productsRes, messagesRes, subscribersRes] = await Promise.all([
        fetchAdminMetrics().catch(() => DEFAULT_METRICS),
        fetchAdminOrders().catch(() => ({ orders: [] })),
        fetchAdminProducts().catch(() => ({ products: [], categories: [] })),
        fetchAdminMessages().catch(() => ({ messages: [] })),
        fetchAdminSubscribers().catch(() => ({ subscribers: [] })),
      ]);

      setMetrics(metricsRes);
      setOrders(ordersRes.orders || []);
      setProducts(productsRes.products || []);
      if (productsRes.categories?.length) {
        setCategories(productsRes.categories);
      }
      setMessages(messagesRes.messages || []);
      setSubscribers(subscribersRes.subscribers || []);
    } catch {
      showNotice('Unable to refresh all metrics right now.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, showNotice]);

  useEffect(() => {
    if (isAuthenticated) {
      void loadDashboardData();
    }
  }, [isAuthenticated, loadDashboardData]);

  // Handle Owner Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      await adminLogin(passcode);
      setIsAuthenticated(true);
      showNotice('Atelier Owner portal unlocked');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Invalid passcode. Please verify credentials.';
      setAuthError(message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setIsAuthenticated(false);
    showNotice('Dashboard locked');
  };

  // Order Actions
  const handleUpdateOrderStatus = async (
    orderId: string,
    status: string,
    step: 1 | 2 | 3 | 4,
    trackingNumber?: string,
  ) => {
    try {
      const { order } = await updateAdminOrderStatus(orderId, {
        status,
        trackingStep: step,
        trackingNumber: trackingNumber || `TRK-${orderId}`,
      });
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? order : o)));
      showNotice(`Order ${orderId} updated to: ${status}`);
    } catch {
      showNotice(`Failed to update order ${orderId}`);
    }
  };

  const handleUpdateReturnStatus = async (orderId: string, returnStatus: string) => {
    try {
      const { order } = await updateAdminOrderReturn(orderId, returnStatus);
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? order : o)));
      showNotice(`Return on ${orderId} updated to: ${returnStatus}`);
    } catch {
      showNotice(`Failed to update return for ${orderId}`);
    }
  };

  // Product Actions
  const handleSaveProductEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      const { product } = await updateAdminProduct(editingProduct.id, {
        name: editingProduct.name,
        shortName: editingProduct.shortName,
        category: editingProduct.category,
        price: Number(editingProduct.price),
        originalPrice: editingProduct.originalPrice ? Number(editingProduct.originalPrice) : undefined,
        badge: editingProduct.badge || undefined,
        featured: editingProduct.featured,
        bestseller: editingProduct.bestseller,
        newArrival: editingProduct.newArrival,
        shortDescription: editingProduct.shortDescription,
        fullDescription: editingProduct.fullDescription,
        image: editingProduct.image,
      });

      setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
      setEditingProduct(null);
      showNotice(`Updated "${product.shortName}"`);
      onRefreshCatalog?.();
    } catch {
      showNotice('Failed to save product changes.');
    }
  };

  const handleDeleteProduct = async (productId: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from the store catalog?`)) {
      return;
    }
    try {
      await deleteAdminProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      showNotice(`Removed "${name}" from catalog.`);
      onRefreshCatalog?.();
    } catch {
      showNotice(`Failed to delete product.`);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || newProdPrice <= 0) {
      showNotice('Please enter product title and valid price.');
      return;
    }
    setSubmittingProduct(true);
    try {
      const newProductPayload: Partial<Product> = {
        name: newProdName.trim(),
        shortName: (newProdShortName || newProdName).trim(),
        category: newProdCategory,
        price: Number(newProdPrice),
        originalPrice: newProdOriginalPrice ? Number(newProdOriginalPrice) : undefined,
        image: newProdImage.trim() || PRESET_PRODUCT_IMAGES[0].url,
        alt: newProdName.trim(),
        badge: (newProdBadge as Product['badge']) || undefined,
        featured: newProdBadge === 'Best Seller',
        bestseller: newProdBadge === 'Best Seller',
        newArrival: newProdBadge === 'New Arrival',
        shortDescription:
          newProdShortDesc.trim() || `Indulgent ${newProdCategory} formulation with botanical actives.`,
        fullDescription:
          newProdFullDesc.trim() ||
          `Hand-crafted ${newProdName} infused with nourishing botanical extracts for visible radiance and skin barrier comfort.`,
        howToUse: newProdHowToUse.trim(),
        keyActives: [
          { name: 'Botanical Actives', percentage: '5%', benefit: 'Soothes and brightens skin' },
          { name: 'Hyaluronic Acid Complex', percentage: '2%', benefit: 'Multi-layer hydration' },
        ],
        skinTypes: ['All Skin Types'],
        variants: [{ label: newProdVariantLabel || 'Standard', price: Number(newProdPrice) }],
      };

      const { product } = await createAdminProduct(newProductPayload);
      setProducts((prev) => [product, ...prev]);
      showNotice(`Published "${product.shortName}" to store catalog!`);
      setActiveTab('products');
      onRefreshCatalog?.();

      // Reset form
      setNewProdName('');
      setNewProdShortName('');
      setNewProdPrice(750);
      setNewProdShortDesc('');
      setNewProdFullDesc('');
    } catch {
      showNotice('Failed to create product.');
    } finally {
      setSubmittingProduct(false);
    }
  };

  // Message Actions
  const handleDeleteMessage = async (id: string) => {
    try {
      await deleteAdminMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      showNotice('Inquiry dismissed.');
    } catch {
      showNotice('Failed to dismiss message.');
    }
  };

  // Copy Subscribers
  const handleCopySubscribers = () => {
    if (!subscribers.length) {
      showNotice('No newsletter subscribers found.');
      return;
    }
    const emails = subscribers.map((s) => s.email).join(', ');
    void navigator.clipboard.writeText(emails);
    showNotice(`Copied ${subscribers.length} subscriber emails to clipboard!`);
  };

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderFilter === 'active') {
        if (o.trackingStep === 4 || o.status.toLowerCase().includes('delivered') || o.cancelInfo)
          return false;
      } else if (orderFilter === 'delivered') {
        if (o.trackingStep !== 4 && !o.status.toLowerCase().includes('delivered')) return false;
      } else if (orderFilter === 'issues') {
        if (!o.returnInfo && !o.cancelInfo) return false;
      }

      if (orderSearchQuery.trim()) {
        const query = orderSearchQuery.toLowerCase();
        const matchesId = o.orderId.toLowerCase().includes(query);
        const matchesName = o.customerName.toLowerCase().includes(query);
        const matchesCity = o.city.toLowerCase().includes(query);
        const matchesPhone = o.phone.toLowerCase().includes(query);
        return matchesId || matchesName || matchesCity || matchesPhone;
      }
      return true;
    });
  }, [orders, orderFilter, orderSearchQuery]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productCategoryFilter !== 'all' && p.category !== productCategoryFilter) {
        return false;
      }
      if (productSearch.trim()) {
        const q = productSearch.toLowerCase();
        return (
          (p.name || '').toLowerCase().includes(q) ||
          (p.shortName || '').toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, productCategoryFilter, productSearch]);

  // ==========================================
  // Render: Passcode Lock Screen
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col justify-center items-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-stone-200 rounded-xl p-8 shadow-sm">
          <div className="text-center mb-6">
            <span
              className="material-symbols-outlined text-4xl text-amber-800 mb-2 inline-block"
              aria-hidden="true"
            >
              admin_panel_settings
            </span>
            <h1 className="font-serif text-2xl font-bold tracking-tight text-stone-900">
              Beauty Bloom Atelier
            </h1>
            <p className="text-sm text-stone-500 mt-1">Store Owner & Operations Console</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="owner-passcode"
                className="block text-xs font-medium uppercase tracking-wider text-stone-600 mb-1"
              >
                Owner Key / Passcode
              </label>
              <input
                id="owner-passcode"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter owner passcode"
                className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-900"
                required
              />
              <p className="text-xs text-stone-600 mt-1.5 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">key</span>
                <span>Default developer key: <strong>bloom2026</strong></span>
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-lg"
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {authLoading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-[18px]">
                    progress_activity
                  </span>
                  <span>Verifying Key...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">lock_open</span>
                  <span>Unlock Owner Console</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onBackToStore}
              className="w-full py-2 text-xs text-stone-500 hover:text-stone-900 transition-colors text-center cursor-pointer"
            >
              ← Return to Customer Storefront
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================
  // Render: Main Owner Dashboard Console
  // ==========================================
  return (
    <div className="min-h-screen bg-stone-100/70 text-stone-900 flex flex-col font-sans">
      {/* Top Bar Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span
              className="material-symbols-outlined text-2xl text-stone-900"
              aria-hidden="true"
            >
              storefront
            </span>
            <div>
              <h1 className="font-serif text-lg font-semibold tracking-tight text-stone-900 leading-none">
                Beauty Bloom Atelier
              </h1>
              <span className="text-xs text-stone-500 font-normal">
                Owner Dashboard & Store Operations
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={loadDashboardData}
              disabled={loading}
              title="Refresh store metrics and orders"
              className="px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span
                className={`material-symbols-outlined text-[16px] ${loading ? 'animate-spin' : ''}`}
              >
                refresh
              </span>
              <span className="hidden sm:inline">Refresh Data</span>
            </button>

            <button
              type="button"
              onClick={onBackToStore}
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">visibility</span>
              <span>View Storefront</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Lock owner console"
              className="p-1.5 text-stone-500 hover:text-rose-600 rounded-md hover:bg-stone-50 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">lock</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          <div className="bg-white border border-stone-200 rounded-lg p-4">
            <div className="text-xs text-stone-500 font-medium uppercase tracking-wider">
              Total Revenue
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-1 font-mono tabular-nums">
              ₹{metrics.totalRevenue.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-stone-600 mt-1">Gross paid orders</div>
          </div>

          <div className="bg-white border border-stone-200 rounded-lg p-4">
            <div className="text-xs text-stone-500 font-medium uppercase tracking-wider">
              Total Orders
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-1 font-mono tabular-nums">
              {metrics.totalOrders}
            </div>
            <div className="text-[11px] text-stone-600 mt-1">
              {metrics.activeOrders} active · {metrics.deliveredOrders} delivered
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-lg p-4">
            <div className="text-xs text-stone-500 font-medium uppercase tracking-wider">
              Avg Order Value
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-1 font-mono tabular-nums">
              ₹{metrics.averageOrderValue.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-stone-600 mt-1">Per transaction</div>
          </div>

          <div className="bg-white border border-stone-200 rounded-lg p-4">
            <div className="text-xs text-stone-500 font-medium uppercase tracking-wider">
              Catalog Items
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-1 font-mono tabular-nums">
              {products.length}
            </div>
            <div className="text-[11px] text-stone-600 mt-1">Active in store</div>
          </div>

          <div className="bg-white border border-stone-200 rounded-lg p-4">
            <div className="text-xs text-stone-500 font-medium uppercase tracking-wider">
              VIP Subscribers
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-1 font-mono tabular-nums">
              {subscribers.length}
            </div>
            <div className="text-[11px] text-stone-600 mt-1">Email community</div>
          </div>

          <div className="bg-white border border-stone-200 rounded-lg p-4">
            <div className="text-xs text-stone-500 font-medium uppercase tracking-wider">
              Inquiries
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-1 font-mono tabular-nums">
              {messages.length}
            </div>
            <div className="text-[11px] text-stone-600 mt-1">Concierge messages</div>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex items-center gap-1 p-1 bg-stone-200/80 rounded-lg w-fit overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">local_shipping</span>
            <span>Orders & Dispatch</span>
            {orders.length > 0 && (
              <span className="text-[10px] bg-stone-100 text-stone-700 px-1.5 py-0.5 rounded font-mono">
                {orders.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'products'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">inventory_2</span>
            <span>Catalog & Stock</span>
            {products.length > 0 && (
              <span className="text-[10px] bg-stone-100 text-stone-700 px-1.5 py-0.5 rounded font-mono">
                {products.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('add-product')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'add-product'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">add_circle</span>
            <span>Add New Product</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('messages')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'messages'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">support_agent</span>
            <span>Concierge Inquiries</span>
            {messages.length > 0 && (
              <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-mono">
                {messages.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('subscribers')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'subscribers'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">mark_email_read</span>
            <span>VIP Subscribers</span>
            {subscribers.length > 0 && (
              <span className="text-[10px] bg-stone-100 text-stone-700 px-1.5 py-0.5 rounded font-mono">
                {subscribers.length}
              </span>
            )}
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: ORDERS & DISPATCH MANAGEMENT                                       */}
        {/* ========================================================================= */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 border border-stone-200 rounded-lg">
              <div className="flex items-center gap-1 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setOrderFilter('all')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    orderFilter === 'all'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  All ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setOrderFilter('active')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    orderFilter === 'active'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  Active ({metrics.activeOrders})
                </button>
                <button
                  type="button"
                  onClick={() => setOrderFilter('delivered')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    orderFilter === 'delivered'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  Delivered ({metrics.deliveredOrders})
                </button>
                <button
                  type="button"
                  onClick={() => setOrderFilter('issues')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    orderFilter === 'issues'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  Returns / Cancelled ({metrics.returnedOrders + metrics.cancelledOrders})
                </button>
              </div>

              <div className="relative min-w-[240px]">
                <span className="material-symbols-outlined absolute left-3 top-2.5 text-stone-400 text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  placeholder="Search Order ID, name, city..."
                  className="w-full pl-9 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded text-xs focus:outline-none focus:border-stone-900"
                />
              </div>
            </div>

            {/* Orders Feed */}
            {filteredOrders.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-lg p-12 text-center">
                <span className="material-symbols-outlined text-4xl text-stone-300 mb-2">
                  inventory
                </span>
                <p className="text-sm font-medium text-stone-800">No orders match this filter.</p>
                <p className="text-xs text-stone-500 mt-1">
                  Place an order in the storefront or adjust your search filter above.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const isDelivered =
                    order.trackingStep === 4 || order.status.toLowerCase().includes('delivered');
                  const hasReturn = Boolean(order.returnInfo);
                  const hasCancel = Boolean(order.cancelInfo);

                  return (
                    <div
                      key={order.orderId}
                      className="bg-white border border-stone-200 rounded-lg p-4 sm:p-5 transition-shadow hover:shadow-xs"
                    >
                      {/* Order Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-semibold text-stone-900">
                            {order.orderId}
                          </span>
                          <span className="text-stone-300">·</span>
                          <span className="text-xs text-stone-500">{order.createdAt}</span>
                          <span className="text-stone-300">·</span>
                          <span className="text-xs font-medium text-stone-700">
                            {order.customerName} ({order.phone})
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-stone-900">
                            ₹{order.total.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[11px] text-stone-500 uppercase">
                            ({order.paymentMethod})
                          </span>
                        </div>
                      </div>

                      {/* Items & Shipping Address Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-3 text-xs">
                        {/* Ordered Items */}
                        <div className="md:col-span-2 space-y-2">
                          <div className="text-[11px] font-medium uppercase tracking-wider text-stone-600">
                            Ordered Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
                          </div>
                          <div className="space-y-1.5">
                            {order.items.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between gap-3 bg-stone-50 p-2 rounded"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {item.image && (
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="w-8 h-8 rounded object-cover border border-stone-200 shrink-0"
                                      referrerPolicy="no-referrer"
                                    />
                                  )}
                                  <div className="truncate">
                                    <p className="font-medium text-stone-900 truncate">{item.name}</p>
                                    <p className="text-[11px] text-stone-500">
                                      {item.variantLabel} × {item.quantity}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-mono text-stone-700 shrink-0">
                                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Customer Delivery Details */}
                        <div className="bg-stone-50/70 p-3 rounded space-y-1 text-xs">
                          <div className="text-[11px] font-medium uppercase tracking-wider text-stone-600 mb-1.5">
                            Delivery Destination
                          </div>
                          <p className="text-stone-800">{order.address}</p>
                          <p className="text-stone-700">
                            {order.city} — {order.pinCode}
                          </p>
                          <p className="text-[11px] text-stone-500 pt-1">
                            Est: {order.estimatedDelivery || '3–4 business days'}
                          </p>
                        </div>
                      </div>

                      {/* Return or Cancellation Callouts */}
                      {hasCancel && (
                        <div className="mb-3 p-3 bg-rose-50/60 border border-rose-200 rounded text-xs text-rose-800">
                          <span className="font-semibold">Cancelled by Customer:</span>{' '}
                          {order.cancelInfo?.reason} (Refund: ₹{order.cancelInfo?.refundAmount})
                        </div>
                      )}

                      {hasReturn && (
                        <div className="mb-3 p-3 bg-amber-50/60 border border-amber-200 rounded text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <span className="font-semibold">Return Requested:</span>{' '}
                            {order.returnInfo?.reason} · Status:{' '}
                            <strong>{order.returnInfo?.status}</strong> (Refund: ₹
                            {order.returnInfo?.refundAmount})
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateReturnStatus(order.orderId, 'Pickup Scheduled')
                              }
                              className="px-2 py-1 bg-white hover:bg-amber-100 border border-amber-300 rounded text-[11px] cursor-pointer"
                            >
                              Schedule Pickup
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateReturnStatus(order.orderId, 'Refund Completed')
                              }
                              className="px-2 py-1 bg-amber-800 hover:bg-amber-900 text-white rounded text-[11px] cursor-pointer"
                            >
                              Approve Refund
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Status & Dispatch Controls */}
                      <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-stone-500">Current Status:</span>
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded ${
                              isDelivered
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-stone-100 text-stone-800'
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>

                        {/* Dispatch step fast-buttons */}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateOrderStatus(
                                order.orderId,
                                'Dispatched from Atelier',
                                2,
                              )
                            }
                            className="px-2.5 py-1 text-[11px] font-medium bg-stone-100 hover:bg-stone-200 text-stone-800 rounded transition-colors cursor-pointer"
                          >
                            Mark Dispatched
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateOrderStatus(
                                order.orderId,
                                'In Transit via Express Courier',
                                3,
                              )
                            }
                            className="px-2.5 py-1 text-[11px] font-medium bg-stone-100 hover:bg-stone-200 text-stone-800 rounded transition-colors cursor-pointer"
                          >
                            Mark In Transit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateOrderStatus(
                                order.orderId,
                                'Delivered & Completed',
                                4,
                              )
                            }
                            className="px-2.5 py-1 text-[11px] font-medium bg-emerald-700 hover:bg-emerald-800 text-white rounded transition-colors cursor-pointer"
                          >
                            Mark Delivered
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: CATALOG PRODUCTS & STOCK                                           */}
        {/* ========================================================================= */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            {/* Catalog search and category filter */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 border border-stone-200 rounded-lg">
              <div className="flex items-center gap-1 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setProductCategoryFilter('all')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                    productCategoryFilter === 'all'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  All ({products.length})
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setProductCategoryFilter(cat.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                      productCategoryFilter === cat.id
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[240px]">
                <span className="material-symbols-outlined absolute left-3 top-2.5 text-stone-400 text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products by title..."
                  className="w-full pl-9 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded text-xs focus:outline-none focus:border-stone-900"
                />
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50/90 border-b border-stone-200 text-stone-600 uppercase text-[10px] tracking-wider font-semibold">
                    <tr>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Badge</th>
                      <th className="py-3 px-4">Rating</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-stone-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-10 h-10 rounded object-cover border border-stone-200 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div className="min-w-0">
                              <p className="font-medium text-stone-900 truncate max-w-xs">
                                {prod.name}
                              </p>
                              <p className="text-[11px] text-stone-600 truncate max-w-xs">
                                {prod.shortDescription}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 capitalize text-stone-700">{prod.category}</td>

                        <td className="py-3 px-4 font-mono font-bold text-stone-900 tabular-nums">
                          ₹{prod.price}
                          {prod.originalPrice && (
                            <span className="text-stone-600 line-through text-[11px] ml-1.5 font-normal">
                              ₹{prod.originalPrice}
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          {prod.badge ? (
                            <span className="text-[11px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                              {prod.badge}
                            </span>
                          ) : (
                            <span className="text-[11px] text-stone-600">—</span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-stone-700 font-mono">
                          ★ {prod.rating} ({prod.reviewCount})
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingProduct(prod)}
                              className="px-2.5 py-1 text-xs font-medium text-stone-700 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded transition-colors cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(prod.id, prod.shortName)}
                              className="p-1 text-stone-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                              title="Delete Product"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: ADD NEW PRODUCT TO ATELIER                                         */}
        {/* ========================================================================= */}
        {activeTab === 'add-product' && (
          <div className="bg-white border border-stone-200 rounded-lg p-6 max-w-3xl mx-auto shadow-xs">
            <div className="mb-6 pb-4 border-b border-stone-100">
              <h2 className="font-serif text-xl font-bold text-stone-900">
                Craft New Product Creation
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Add a new cosmetic, skincare, or haircare product to the live Beauty Bloom catalog.
              </p>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Product Full Name *</label>
                  <input
                    type="text"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="e.g. Damascus Rose Revitalizing Mist"
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block font-medium text-stone-700 mb-1">Short Name</label>
                  <input
                    type="text"
                    value={newProdShortName}
                    onChange={(e) => setNewProdShortName(e.target.value)}
                    placeholder="e.g. Rose Revitalizing Mist"
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Category *</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value as CategoryId)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs capitalize"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-stone-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(Number(e.target.value))}
                    min={1}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block font-medium text-stone-700 mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    value={newProdOriginalPrice || ''}
                    onChange={(e) =>
                      setNewProdOriginalPrice(e.target.value ? Number(e.target.value) : undefined)
                    }
                    placeholder="Optional MRP"
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Store Badge</label>
                  <select
                    value={newProdBadge}
                    onChange={(e) => setNewProdBadge(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                  >
                    <option value="New Arrival">New Arrival</option>
                    <option value="Best Seller">Best Seller</option>
                    <option value="Curated Set">Curated Set</option>
                    <option value="">No Badge</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-stone-700 mb-1">Standard Size / Variant</label>
                  <input
                    type="text"
                    value={newProdVariantLabel}
                    onChange={(e) => setNewProdVariantLabel(e.target.value)}
                    placeholder="e.g. 50 ml or Standard"
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-stone-700 mb-1">Product Image URL *</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newProdImage}
                    onChange={(e) => setNewProdImage(e.target.value)}
                    placeholder="Paste image link"
                    className="flex-1 px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                    required
                  />
                </div>

                {/* Preset image picker helpers */}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="text-[11px] text-stone-600 self-center mr-1">Presets:</span>
                  {PRESET_PRODUCT_IMAGES.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setNewProdImage(preset.url)}
                      className={`px-2 py-0.5 text-[11px] rounded border transition-colors cursor-pointer ${
                        newProdImage === preset.url
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-medium text-stone-700 mb-1">Short Description</label>
                <input
                  type="text"
                  value={newProdShortDesc}
                  onChange={(e) => setNewProdShortDesc(e.target.value)}
                  placeholder="1-2 sentences summarizing benefits"
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-stone-700 mb-1">Full Ritual Description</label>
                <textarea
                  rows={3}
                  value={newProdFullDesc}
                  onChange={(e) => setNewProdFullDesc(e.target.value)}
                  placeholder="Detailed explanation of texture, active ingredients, and dermatological benefits..."
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="px-4 py-2 text-xs text-stone-600 hover:text-stone-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingProduct}
                  className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {submittingProduct ? (
                    <>
                      <span className="material-symbols-outlined text-[16px] animate-spin">
                        progress_activity
                      </span>
                      <span>Publishing...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[16px]">publish</span>
                      <span>Publish to Storefront</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: CONCIERGE INQUIRIES                                                */}
        {/* ========================================================================= */}
        {activeTab === 'messages' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2">
              <h2 className="text-sm font-semibold text-stone-900">
                Customer Concierge Inquiries ({messages.length})
              </h2>
              <span className="text-xs text-stone-500">Messages sent through Contact Concierge</span>
            </div>

            {messages.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-lg p-12 text-center">
                <span className="material-symbols-outlined text-4xl text-stone-300 mb-2">
                  mark_chat_read
                </span>
                <p className="text-sm font-medium text-stone-800">No concierge inquiries yet.</p>
                <p className="text-xs text-stone-500 mt-1">
                  Customer consultations submitted via the store concierge will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="bg-white border border-stone-200 rounded-lg p-4 sm:p-5 text-xs flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-stone-900">{msg.name}</span>
                        <span className="text-stone-300">·</span>
                        <a
                          href={`mailto:${msg.email}`}
                          className="text-stone-600 hover:text-stone-900 underline"
                        >
                          {msg.email}
                        </a>
                        <span className="text-stone-300">·</span>
                        <span className="text-stone-600 text-[11px]">
                          {new Date(msg.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <p className="text-stone-800 whitespace-pre-line bg-stone-50 p-3 rounded border border-stone-100">
                        "{msg.message}"
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      <a
                        href={`mailto:${msg.email}?subject=Beauty%20Bloom%20Concierge%20Response`}
                        className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded text-xs font-medium transition-colors flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[14px]">reply</span>
                        <span>Reply</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg.id)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                        title="Dismiss Inquiry"
                      >
                        <span className="material-symbols-outlined text-[18px]">check_circle</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: VIP NEWSLETTER SUBSCRIBERS                                         */}
        {/* ========================================================================= */}
        {activeTab === 'subscribers' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2">
              <div>
                <h2 className="text-sm font-semibold text-stone-900">
                  VIP Journal Subscribers ({subscribers.length})
                </h2>
                <p className="text-xs text-stone-500">
                  Customers registered to receive beauty rituals, previews & discount codes.
                </p>
              </div>

              {subscribers.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopySubscribers}
                  className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">content_copy</span>
                  <span>Copy All Emails</span>
                </button>
              )}
            </div>

            {subscribers.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-lg p-12 text-center">
                <span className="material-symbols-outlined text-4xl text-stone-300 mb-2">
                  mail_outline
                </span>
                <p className="text-sm font-medium text-stone-800">No newsletter subscribers yet.</p>
                <p className="text-xs text-stone-500 mt-1">
                  When visitors subscribe via the journal section or footer, their email will appear
                  here.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase text-[10px] tracking-wider font-semibold">
                    <tr>
                      <th className="py-3 px-4">Email Address</th>
                      <th className="py-3 px-4">Subscribed Date</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {subscribers.map((sub, idx) => (
                      <tr key={idx} className="hover:bg-stone-50/50">
                        <td className="py-3 px-4 font-medium text-stone-900">{sub.email}</td>
                        <td className="py-3 px-4 text-stone-500">
                          {new Date(sub.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <a
                            href={`mailto:${sub.email}`}
                            className="text-stone-500 hover:text-stone-900 text-xs font-medium inline-flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-[14px]">mail</span>
                            <span>Email</span>
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Product Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
              <h3 className="font-serif text-lg font-bold text-stone-900">
                Edit "{editingProduct.shortName}"
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="text-stone-400 hover:text-stone-900 p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveProductEdit} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-stone-700 mb-1">Product Title</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, name: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Badge</label>
                  <select
                    value={editingProduct.badge || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        badge: (e.target.value as Product['badge']) || undefined,
                      })
                    }
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                  >
                    <option value="">None</option>
                    <option value="Best Seller">Best Seller</option>
                    <option value="New Arrival">New Arrival</option>
                    <option value="Curated Set">Curated Set</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-stone-700 mb-1">Short Description</label>
                <input
                  type="text"
                  value={editingProduct.shortDescription}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, shortDescription: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-stone-900 text-stone-900 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 text-stone-600 hover:text-stone-900 text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded text-xs font-medium transition-colors cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Action Notice Toast */}
      {actionNotice && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 rounded-full bg-stone-900 text-white px-5 py-2.5 text-xs font-medium shadow-lg flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[16px] text-emerald-400">
            check_circle
          </span>
          <span>{actionNotice}</span>
        </div>
      )}
    </div>
  );
}
