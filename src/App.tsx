import { useCallback, useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { BottomNav } from './components/BottomNav';
import { CartDrawer } from './components/CartDrawer';
import { CategoryGrid } from './components/CategoryGrid';
import { ConcernFinderSection } from './components/ConcernFinderSection';
import { DailyRitualSection } from './components/DailyRitualSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { HomepageSections } from './components/HomepageSections';
import { InfoModal } from './components/InfoModal';
import { Navbar } from './components/Navbar';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SearchModal } from './components/SearchModal';
import { ShopCatalogView } from './components/ShopCatalogView';
import { WishlistDrawer } from './components/WishlistDrawer';
import { PRODUCTS } from './data/catalog';
import type {
  CartItem,
  CategoryId,
  InfoModalTopic,
  OrderCancelInfo,
  OrderRecord,
  OrderReturnInfo,
  Product,
  UserAccount,
} from './types/store';

const STORAGE_KEYS = {
  cart: 'skinora_cart_v1',
  wishlist: 'skinora_wishlist_v1',
  user: 'skinora_user_v1',
  orders: 'skinora_orders_v1',
};

const INITIAL_CART: CartItem[] = [
  { productId: 'niacinamide-serum', variantLabel: '10 ml', quantity: 1 },
];

const INITIAL_WISHLIST: string[] = ['spf-50-gel-sunscreen', 'maybelline-fit-me-foundation'];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<'home' | 'shop'>('home');
  const [shopCategory, setShopCategory] = useState<CategoryId | 'all'>('all');
  const [shopTagFilter, setShopTagFilter] = useState<'bestsellers' | 'new' | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, INITIAL_CART));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.wishlist, INITIAL_WISHLIST),
  );
  const [user, setUser] = useState<UserAccount | null>(() => readStorage(STORAGE_KEYS.user, null));
  const [orders, setOrders] = useState<OrderRecord[]>(() => readStorage(STORAGE_KEYS.orders, []));

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'bag' | 'checkout'>('bag');
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [infoTopic, setInfoTopic] = useState<InfoModalTopic>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      if (user) localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      else localStorage.removeItem(STORAGE_KEYS.user);
    } catch {
      // Ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = useCallback(
    (product: Product, variantLabel?: string, quantity = 1) => {
      const targetVariant = variantLabel ?? product.variants[0].label;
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
    [showToast],
  );

  const handleBuyNow = useCallback(
    (product: Product, variantLabel?: string, quantity = 1) => {
      handleAddToCart(product, variantLabel, quantity);
      setSelectedProduct(null);
      setCartInitialStep('checkout');
      setCartOpen(true);
    },
    [handleAddToCart],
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
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast],
  );

  const handleMoveWishlistToBag = useCallback(
    (product: Product) => {
      handleAddToCart(product);
      setWishlist((prev) => prev.filter((id) => id !== product.id));
    },
    [handleAddToCart],
  );

  const handleNavigateHome = useCallback(() => {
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
        onClose={() => {
          setCartOpen(false);
          setCartInitialStep('bag');
        }}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onOrderPlaced={(order) => {
          setOrders((prev) => [order, ...prev]);
          showToast(`Order ${order.orderId} confirmed!`);
        }}
        onBrowseShop={() => handleNavigateShop('all', null)}
      />

      <WishlistDrawer
        open={wishlistOpen}
        wishlistIds={wishlist}
        onClose={() => setWishlistOpen(false)}
        onRemoveWishlist={handleToggleWishlist}
        onMoveToBag={handleMoveWishlistToBag}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      <AuthModal
        open={authOpen}
        initialMode={authInitialMode}
        user={user}
        orders={orders}
        wishlistIds={wishlist}
        cart={cart}
        onClose={() => setAuthOpen(false)}
        onLogin={(acct) => {
          setUser(acct);
          showToast('Signed in to your Account');
        }}
        onLogout={() => {
          setUser(null);
          showToast('Signed out');
        }}
        onRequestReturn={(orderId, returnInfo: OrderReturnInfo) => {
          setOrders((prev) =>
            prev.map((order) =>
              order.orderId === orderId
                ? {
                    ...order,
                    status: `Return Requested — ${returnInfo.status}`,
                    returnInfo,
                  }
                : order,
            ),
          );
          showToast(`Return requested for ${orderId}`);
        }}
        onCancelOrder={(orderId, cancelInfo: OrderCancelInfo) => {
          setOrders((prev) =>
            prev.map((order) =>
              order.orderId === orderId
                ? {
                    ...order,
                    status: 'Cancelled',
                    cancelInfo,
                  }
                : order,
            ),
          );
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
