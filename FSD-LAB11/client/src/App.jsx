import { useState, useEffect } from 'react';
import SwitcherBar from './components/SwitcherBar';
import Navbar from './components/Navbar';
import AuthScreen from './components/AuthScreen';
import StoreScreen from './components/StoreScreen';
import AddProductScreen from './components/AddProductScreen';
import CartScreen from './components/CartScreen';
import CheckoutScreen from './components/CheckoutScreen';
import Footer from './components/Footer';
import './App.css';

const INITIAL_CATALOG = [
  {
    id: 'v-1',
    name: 'Artisan Earth Ceramic Vase',
    category: 'Ceramics',
    price: 52.0,
    originalPrice: 68.0,
    rating: '4.9',
    badge: 'BESTSELLER',
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'v-2',
    name: 'Lavender & Cedar Soy Candle',
    category: 'Aromatherapy',
    price: 28.0,
    originalPrice: null,
    rating: '4.8',
    badge: 'ECO CHOICE',
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'v-3',
    name: 'Pure Organic Linen Throw',
    category: 'Textiles',
    price: 84.0,
    originalPrice: 110.0,
    rating: '5.0',
    badge: 'LIMITED',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'v-4',
    name: 'Monstera Botanical Planter Set',
    category: 'Botanicals',
    price: 44.0,
    originalPrice: null,
    rating: '4.9',
    badge: null,
    image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=600&q=80',
  },
];

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('verdant_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeScreen, setActiveScreen] = useState(() =>
    localStorage.getItem('verdant_user') ? 'store' : 'auth'
  );
  const [products, setProducts] = useState(INITIAL_CATALOG);
  const [cart, setCart] = useState([
    { ...INITIAL_CATALOG[0], qty: 2 },
    { ...INITIAL_CATALOG[1], qty: 2 },
  ]);
  const [wishlist, setWishlist] = useState(['v-1']);
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  // Verify saved token against NestJS GET /auth/me on startup
  useEffect(() => {
    if (!user?.token) return;
    fetch('http://localhost:3000/auth/me', {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then((res) => {
        if (!res.ok) {
          localStorage.removeItem('verdant_user');
          setUser(null);
          setActiveScreen('auth');
        }
      })
      .catch(() => {});
  }, []);

  // Load products from NestJS GET /products
  useEffect(() => {
    fetch('http://localhost:3000/products')
      .then((res) => res.json())
      .then((payload) => {
        const list = Array.isArray(payload) ? payload : payload.data || [];
        if (list.length > 0) {
          const mapped = list.map((item, i) => ({
            id: `api-${item.id}`,
            backendId: item.id,
            name: item.name,
            category: i % 2 === 0 ? 'Ceramics' : 'Aromatherapy',
            price: Number(item.price),
            rating: '4.9',
            badge: 'LIVE API',
            image:
              i % 2 === 0
                ? 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80'
                : 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80',
          }));
          setProducts([...INITIAL_CATALOG, ...mapped]);
        }
      })
      .catch(() => {});
  }, []);

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // Protected Screen Navigation (Enforces Authentication & Role Authorization)
  const handleNavigate = (screen) => {
    if (screen !== 'auth' && !user) {
      showToast('warning', 'Authentication required: Please sign in first.');
      setActiveScreen('auth');
      return;
    }
    if (screen === 'add-product' && user?.role !== 'admin') {
      showToast('danger', '403 Forbidden: Only Admin accounts can access the Seller Inventory Portal.');
      return;
    }
    setActiveScreen(screen);
  };

  const handleLoginSuccess = (userData) => {
    localStorage.setItem('verdant_user', JSON.stringify(userData));
    setUser(userData);
    setActiveScreen('store');
    showToast('success', `Authenticated as ${userData.name} (${userData.role.toUpperCase()})`);
  };

  const handleLogout = () => {
    localStorage.removeItem('verdant_user');
    setUser(null);
    setActiveScreen('auth');
    showToast('info', 'Signed out. Session token cleared.');
  };

  const handleAddToCart = (product) => {
    if (!user) {
      showToast('warning', 'Please sign in before adding items to your bag.');
      setActiveScreen('auth');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, qty: 1 }];
    });
    showToast('success', `"${product.name}" added to your Verdant bag.`);
  };

  const handleUpdateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleToggleWishlist = (id) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((w) => w !== id) : [...prev, id]));
  };

  // Admin-Only POST /products (Verified by NestJS AuthGuard + RolesGuard)
  const handleCreateProduct = async (newProductData) => {
    try {
      const res = await fetch('http://localhost:3000/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token || ''}`,
        },
        body: JSON.stringify({
          name: newProductData.name,
          price: newProductData.price,
        }),
      });
      const payload = await res.json();

      if (!res.ok) {
        showToast('danger', `${res.status} ${payload.message || 'Authorization failed'}`);
        return;
      }

      const created = payload.data || payload;
      const fullProduct = {
        ...newProductData,
        id: `api-${created.id}`,
        backendId: created.id,
      };
      setProducts((prev) => [fullProduct, ...prev]);
      setActiveScreen('store');
      showToast('success', `Published "${fullProduct.name}" (Verified by NestJS RolesGuard)!`);
    } catch {
      showToast('danger', 'Could not reach NestJS /products endpoint.');
    }
  };

  const handleDeleteProduct = async (product) => {
    try {
      const res = await fetch(`http://localhost:3000/products/${product.backendId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${user?.token || ''}`,
        },
      });
      const payload = await res.json();
      if (!res.ok) {
        showToast('danger', `${res.status} ${payload.message || 'Forbidden'}`);
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      showToast('success', `Removed "${product.name}" from catalog.`);
    } catch {
      showToast('danger', 'Delete request failed.');
    }
  };

  const handlePlaceOrder = async (orderDetails) => {
    const itemsCount = totalCartCount;
    try {
      await fetch('http://localhost:3000/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token || ''}`,
        },
        body: JSON.stringify(orderDetails),
      });
    } catch {}

    const confirmedOrder = {
      id: Math.floor(10000 + Math.random() * 90000),
      ...orderDetails,
      itemsCount,
    };
    setOrders((prev) => [confirmedOrder, ...prev]);
    setCart([]);
    showToast('success', `Order #${confirmedOrder.id} confirmed!`);
  };

  return (
    <>
      <SwitcherBar
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        cartCount={totalCartCount}
      />

      <Navbar
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={totalCartCount}
        user={user}
        onLogout={handleLogout}
      />

      {toast && (
        <div className="container mt-3">
          <div className={`alert alert-${toast.type} shadow-sm mb-0`} role="alert">
            {toast.message}
          </div>
        </div>
      )}

      {activeScreen === 'auth' && (
        <AuthScreen onLoginSuccess={handleLoginSuccess} />
      )}

      {activeScreen === 'store' && user && (
        <StoreScreen
          products={products}
          searchQuery={searchQuery}
          wishlist={wishlist}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
          onDeleteProduct={handleDeleteProduct}
          onNavigate={handleNavigate}
          isAdmin={user.role === 'admin'}
        />
      )}

      {activeScreen === 'add-product' && user?.role === 'admin' && (
        <AddProductScreen
          onCreateProduct={handleCreateProduct}
          onBackToStore={() => handleNavigate('store')}
        />
      )}

      {activeScreen === 'cart' && user && (
        <CartScreen
          cart={cart}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveFromCart}
          onProceedCheckout={() => handleNavigate('checkout')}
          onBackToStore={() => handleNavigate('store')}
        />
      )}

      {activeScreen === 'checkout' && user && (
        <CheckoutScreen
          cart={cart}
          orders={orders}
          onPlaceOrder={handlePlaceOrder}
          onBackToStore={() => handleNavigate('store')}
        />
      )}

      <Footer onNavigate={handleNavigate} />
    </>
  );
}
