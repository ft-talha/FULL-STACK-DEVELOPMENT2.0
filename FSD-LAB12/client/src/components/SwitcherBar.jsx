export default function SwitcherBar({ activeScreen, onNavigate, cartCount }) {
  const screens = [
    { id: 'auth', label: '1. Auth / Login', icon: 'fa-lock' },
    { id: 'store', label: '2. Main Store', icon: 'fa-store' },
    { id: 'add-product', label: '3. Add Product', icon: 'fa-plus-circle' },
    { id: 'cart', label: `4. Cart (${cartCount})`, icon: 'fa-bag-shopping' },
    { id: 'checkout', label: '5. Checkout', icon: 'fa-credit-card' },
  ];

  return (
    <div className="switcher-bar">
      <div className="container d-flex align-items-center justify-content-between overflow-auto py-1 gap-2">
        <div className="d-flex align-items-center gap-2">
          <span className="text-white opacity-75 small fw-bold me-2 d-none d-sm-inline">
            <i className="fa-solid fa-layer-group text-warning me-1"></i> SCREEN:
          </span>
          {screens.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onNavigate(s.id)}
              className={`switcher-pill ${activeScreen === s.id ? 'active' : ''}`}
            >
              <i className={`fa-solid ${s.icon}`}></i> {s.label}
            </button>
          ))}
        </div>
        <span className="text-warning small fw-semibold d-none d-lg-inline">
          <i className="fa-solid fa-shield-halved me-1"></i> VERDANT &amp; CO. Engine
        </span>
      </div>
    </div>
  );
}
