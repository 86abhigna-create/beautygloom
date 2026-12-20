import { useCallback, useEffect, useState } from 'react';
import { AuthModal, type AuthSubmitPayload } from './components/AuthModal';
import { BottomNav } from './components/BottomNav';
import { CartDrawer, type CheckoutSubmission } from './components/CartDrawer';
import { CategoryGrid } from './components/CategoryGrid';
import { ConcernFinderSection } from './components/ConcernFinderSection';
import { DailyRitualSection } from './components/DailyRitualSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { HomepageSections } from './components/HomepageSections';
import { InfoModal } from './components/InfoModal';
import { Navbar } from './components/Navbar';
import { OwnerDashboard } from './components/OwnerDashboard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SearchModal } from './components/SearchModal';
import { ShopCatalogView } from './components/ShopCatalogView';
import { WishlistDrawer } from './components/WishlistDrawer';
import { useCatalog } from './context/CatalogContext';
import {
  cancelOrderItems,
  fetchAccountSession,
  getAdminToken,
  getAuthToken,
  loginAccount,
  placeOrderRequest,
  requestOrderReturn,
  saveAccountState,
  setAdminToken,
  setAuthToken,
  signupAccount,
} from './lib/api';
import type {
  CartItem,
  CategoryId,
  InfoModalTopic,
  OrderRecord,
  Product,
  UserAccount,
} from './types/store';

const STORAGE_KEYS = {
  cart: 'skinora_cart_v1',
  wishlist: 'skinora_wishlist_v1',
};

function clearGuestStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.cart);
    localStorage.removeItem(STORAGE_KEYS.wishlist);
  } catch {
    // Ignore storage errors
  }
}

export default function App() {
  const { refreshCatalog } = useCatalog();
  const [activeView, setActiveView] = useState<'home' | 'shop' | 'owner'>('home');
  const [shopCategory, setShopCategory] = useState<CategoryId | 'all'>('all');
  const [shopTagFilter, setShopTagFilter] = useState<'bestsellers' | 'new' | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [user, setUser] = useState<UserAccount | null>(null);
  const [isOwnerAuthenticated, setIsOwnerAuthenticated] = useState<boolean>(() =>
    Boolean(getAdminToken()),
  );
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const isAuthenticated = Boolean(user || isOwnerAuthenticated);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'bag' | 'checkout'>('bag');
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [authPromptMessage, setAuthPromptMessage] = useState<string | null>(null);
  const [infoTopic, setInfoTopic] = useState<InfoModalTopic>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    clearGuestStorage();
    const existingToken = getAuthToken();
    if (!existingToken) return;
    void fetchAccountSession()
      .then((session) => {
        setUser(session.user);
        setCart(session.cart);
        setWishlist(session.wishlist);
        setOrders(session.orders);
      })
      .catch(() => {
        setAuthToken(null);
      });
  }, []);

  useEffect(() => {
    if (!user || !getAuthToken()) return;
    const timer = window.setTimeout(() => {
      void saveAccountState({ cart, wishlist }).catch(() => {
        // Ignore transient background sync errors
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [cart, wishlist, user]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const requireAuthForAction = useCallback((message: string) => {
    setAuthPromptMessage(message);
    setAuthInitialMode('login');
    setAuthOpen(true);
  }, []);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = useCallback(
    (product: Product, variantLabel?: string, quantity = 1) => {
      if (!isAuthenticated) {
        requireAuthForAction('Please sign in or create an account to add products to your shopping bag.');
        return;
      }
      const targetVariant = variantLabel ?? product.variants[0]?.label ?? 'Standard';
      setCart((prev) => {
        const existingIdx = prev.findIndex(
          (i) => i.productId === product.id && i.variantLabel === targetVariant,
        );
        if (existingIdx >= 0) {
          const next = [...prev];
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: next[existingIdx].quantity + quantity,
          };
          return next;
        }
        return [...prev, { productId: product.id, variantLabel: targetVariant, quantity }];
      });
      showToast(`Added ${product.shortName} to shopping bag`);
    },
    [isAuthenticated, requireAuthForAction, showToast],
  );

  const handleBuyNow = useCallback(
    (product: Product, variantLabel?: string, quantity = 1) => {
      if (!isAuthenticated) {
        requireAuthForAction('Please sign in or create an account to add products to your shopping bag.');
        return;
      }
      handleAddToCart(product, variantLabel, quantity);
      setSelectedProduct(null);
      setCartInitialStep('checkout');
      setCartOpen(true);
    },
    [handleAddToCart, isAuthenticated, requireAuthForAction],
  );

  const handleUpdateQuantity = useCallback(
    (productId: string, variantLabel: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.productId === productId && item.variantLabel === variantLabel
              ? { ...item, quantity: item.quantity + delta }
              : item,
          )
          .filter((item) => item.quantity > 0),
      );
    },
    [],
  );

  const handleRemoveCartItem = useCallback((productId: string, variantLabel: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantLabel === variantLabel)),
    );
  }, []);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      if (!isAuthenticated) {
        requireAuthForAction('Please sign in or create an account to save products to your wishlist.');
        return;
      }
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [isAuthenticated, requireAuthForAction, showToast],
  );

  const handleMoveWishlistToBag = useCallback(
    (product: Product) => {
      if (!isAuthenticated) {
        requireAuthForAction('Please sign in or create an account to add products to your shopping bag.');
        return;
      }
      handleAddToCart(product);
      setWishlist((prev) => prev.filter((id) => id !== product.id));
    },
    [handleAddToCart, isAuthenticated, requireAuthForAction],
  );

  const handleNavigateHome = useCallback(() => {
    setIsOwnerAuthenticated(Boolean(getAdminToken()));
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateShop = useCallback((category: CategoryId | 'all' = 'all', tag: 'bestsellers' | 'new' | null = null) => {
    setShopCategory(category);
    setShopTagFilter(tag);
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScrollSection = useCallback((sectionId: string) => {
    setActiveView('home');
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  }, []);

  const handleNavigateOwner = useCallback(() => {
    setActiveView('owner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (activeView === 'owner') {
    return (
      <div id="top" className="min-h-screen bg-stone-100 text-stone-900">
        <OwnerDashboard
          onBackToStore={handleNavigateHome}
          onRefreshCatalog={refreshCatalog}
          onSelectProduct={(product) => setSelectedProduct(product)}
        />
        {selectedProduct && (
          <ProductDetailModal
            product={selectedProduct}
            isWishlisted={wishlist.includes(selectedProduct.id)}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={(product, variantLabel, qty) => handleAddToCart(product, variantLabel, qty)}
            onBuyNow={(product, variantLabel, qty) => handleBuyNow(product, variantLabel, qty)}
            onToggleWishlist={handleToggleWishlist}
          />
        )}
      </div>
    );
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Navbar
        activeView={activeView}
        activeCategory={shopCategory}
        cartCount={totalCartCount}
        wishlistCount={wishlist.length}
        ordersCount={orders.length}
        user={user}
        onNavigateHome={handleNavigateHome}
        onNavigateShop={(cat) => handleNavigateShop(cat ?? 'all', null)}
        onScrollSection={handleScrollSection}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenCart={() => {
          setCartInitialStep('bag');
          setCartOpen(true);
        }}
        onOpenAuth={(mode = 'login') => {
          setAuthPromptMessage(null);
          setAuthInitialMode(mode);
          setAuthOpen(true);
        }}
        onOpenContact={() => setInfoTopic('contact')}
      />

      <main className="flex-1">
        {activeView === 'home' ? (
          <>
            <Hero onShopNow={() => handleNavigateShop('all', null)} />
            <CategoryGrid onSelectCategory={(cat) => handleNavigateShop(cat, null)} />
            <DailyRitualSection onSelectCategory={(cat) => handleNavigateShop(cat, null)} />
            <ConcernFinderSection
              wishlistIds={wishlist}
              onAddToCart={(product) => handleAddToCart(product)}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={(product) => setSelectedProduct(product)}
              onSelectCategory={(cat) => handleNavigateShop(cat, null)}
            />
            <HomepageSections
              wishlistIds={wishlist}
              onAddToCart={(product) => handleAddToCart(product)}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={(product) => setSelectedProduct(product)}
              onSelectCategory={(cat) => handleNavigateShop(cat, null)}
              onBrowseAllProducts={() => handleNavigateShop('all', null)}
              onBrowseBestSellers={() => handleNavigateShop('all', 'bestsellers')}
              onNewsletterSubscribed={() => showToast('Welcome to the Beauty Bloom Journal! Code: BLOOM10')}
            />
          </>
        ) : (
          <ShopCatalogView
            selectedCategory={shopCategory}
            initialFilterTag={shopTagFilter}
            wishlistIds={wishlist}
            onSelectCategory={(cat) => setShopCategory(cat)}
            onBackHome={handleNavigateHome}
            onAddToCart={(product) => handleAddToCart(product)}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={(product) => setSelectedProduct(product)}
          />
        )}
      </main>

      <Footer
        onSelectCategory={(cat) => handleNavigateShop(cat, null)}
        onScrollWhySkinora={() => handleScrollSection('why-beauty-bloom')}
        onOpenInfoModal={(topic) => setInfoTopic(topic)}
        onShareToast={showToast}
      />

      <BottomNav
        activeView={activeView}
        wishlistCount={wishlist.length}
        user={user}
        onNavigateHome={handleNavigateHome}
        onNavigateShop={() => handleNavigateShop('all', null)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenAuth={() => {
          setAuthPromptMessage(null);
          setAuthInitialMode('login');
          setAuthOpen(true);
        }}
      />

      {/* Interactive Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        isWishlisted={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(product, variantLabel, qty) => handleAddToCart(product, variantLabel, qty)}
        onBuyNow={(product, variantLabel, qty) => handleBuyNow(product, variantLabel, qty)}
        onToggleWishlist={handleToggleWishlist}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onAddToCart={(p) => handleAddToCart(p)}
        onSelectCategory={(cat) => handleNavigateShop(cat, null)}
      />

      <CartDrawer
        open={cartOpen}
        initialStep={cartInitialStep}
        items={cart}
        user={user}
        isAuthenticated={isAuthenticated}
        onClose={() => {
          setCartOpen(false);
          setCartInitialStep('bag');
        }}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onPlaceOrder={async (payload: CheckoutSubmission) => {
          const { order } = await placeOrderRequest(payload);
          if (user) {
            setOrders((prev) => [order, ...prev]);
          }
          showToast(`Order ${order.orderId} confirmed!`);
          return order;
        }}
        onBrowseShop={() => handleNavigateShop('all', null)}
        onOpenAuth={(mode = 'login') => {
          setAuthPromptMessage('Please sign in or create an account to add products to your shopping bag.');
          setAuthInitialMode(mode);
          setAuthOpen(true);
        }}
      />

      <WishlistDrawer
        open={wishlistOpen}
        wishlistIds={wishlist}
        isAuthenticated={isAuthenticated}
        onClose={() => setWishlistOpen(false)}
        onRemoveWishlist={handleToggleWishlist}
        onMoveToBag={handleMoveWishlistToBag}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onOpenAuth={(mode = 'login') => {
          setAuthPromptMessage('Please sign in or create an account to save products to your wishlist.');
          setAuthInitialMode(mode);
          setAuthOpen(true);
        }}
      />

      <AuthModal
        open={authOpen}
        initialMode={authInitialMode}
        authPrompt={authPromptMessage}
        user={user}
        orders={orders}
        wishlistIds={wishlist}
        cart={cart}
        onClose={() => {
          setAuthOpen(false);
          setAuthPromptMessage(null);
        }}
        onLogin={async (payload: AuthSubmitPayload) => {
          const session =
            payload.mode === 'signup'
              ? await signupAccount({
                  name: payload.name ?? '',
                  email: payload.email,
                  password: payload.password,
                  phone: payload.phone,
                  cart,
                  wishlist,
                })
              : await loginAccount({
                  email: payload.email,
                  password: payload.password,
                });

          if (session.isOwner && session.adminToken) {
            setAdminToken(session.adminToken);
            setIsOwnerAuthenticated(true);
            setAuthPromptMessage(null);
            setAuthOpen(false);
            handleNavigateOwner();
            showToast('Signed in to Owner Dashboard');
            return;
          }

          setAuthToken(session.token);
          setUser(session.user);
          setCart(session.cart);
          setWishlist(session.wishlist);
          setOrders(session.orders);
          if (authPromptMessage) {
            setAuthOpen(false);
          }
          setAuthPromptMessage(null);
          showToast('Signed in to your Account');
        }}
        onLogout={() => {
          setAuthToken(null);
          setAdminToken(null);
          setIsOwnerAuthenticated(false);
          setUser(null);
          setOrders([]);
          setCart([]);
          setWishlist([]);
          clearGuestStorage();
          showToast('Signed out');
        }}
        onRequestReturn={async (orderId, returnPayload) => {
          const { order } = await requestOrderReturn(orderId, returnPayload);
          setOrders((prev) => prev.map((item) => (item.orderId === orderId ? order : item)));
          showToast(`Return requested for ${orderId}`);
        }}
        onCancelOrder={async (orderId, cancelPayload) => {
          const { order } = await cancelOrderItems(orderId, cancelPayload);
          setOrders((prev) => prev.map((item) => (item.orderId === orderId ? order : item)));
          showToast(`Cancelled products in order ${orderId}`);
        }}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onUpdateCartQuantity={handleUpdateQuantity}
        onRemoveCartItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setCartInitialStep('checkout');
          setCartOpen(true);
        }}
        onBrowseShop={() => handleNavigateShop('all', null)}
      />

      <InfoModal topic={infoTopic} onClose={() => setInfoTopic(null)} onToast={showToast} />

      {/* Interactive Cart & Wishlist Feedback Toast */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-20 right-6 z-50 rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-3 font-label text-label-md shadow-md flex items-center gap-gutter-sm"
        >
          <span
            className="material-symbols-outlined text-[18px] text-light-inverse-primary"
            aria-hidden="true"
          >
            check_circle
          </span>
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
