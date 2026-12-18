export default function Navbar({
  activeScreen,
  onNavigate,
  searchQuery,
  onSearchChange,
  cartCount,
  user,
  onLogout,
}) {
  return (
    <nav className="navbar navbar-expand-lg navbar-custom">
      <div className="container">
        <span onClick={() => onNavigate('store')} className="navbar-brand-logo mb-0">
          <i className="fa-solid fa-seedling text-warning me-2"></i>VERDANT <span>&amp; Co.</span>
        </span>

        <div className="d-none d-lg-block mx-auto" style={{ width: '340px' }}>
          <div className="input-group">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeScreen !== 'store') onNavigate('store');
              }}
              className="form-control search-input"
              placeholder="Search organic pots, linen, candles..."
            />
            <button className="search-btn" type="button" onClick={() => onNavigate('store')}>
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 gap-lg-3">
          <button
            type="button"
            onClick={() => onNavigate('store')}
            className={`nav-link-custom d-none d-md-inline ${activeScreen === 'store' ? 'active' : ''}`}
          >
            Store
          </button>
          <button
            type="button"
            onClick={() => onNavigate('add-product')}
            className={`nav-link-custom d-none d-md-inline ${activeScreen === 'add-product' ? 'active' : ''}`}
          >
            Add Item
          </button>

          <button
            type="button"
            onClick={() => onNavigate('cart')}
            className="btn btn-outline-light rounded-circle position-relative d-flex align-items-center justify-content-center"
            style={{ width: '42px', height: '42px', padding: 0 }}
          >
            <i className="fa-solid fa-bag-shopping"></i>
            <span className="cart-badge">{cartCount}</span>
          </button>

          {!user ? (
            <button type="button" className="btn-gold" onClick={() => onNavigate('auth')}>
              <i className="fa-solid fa-right-to-bracket me-2"></i> Sign In
            </button>
          ) : (
            <div className="dropdown">
              <button
                className="btn btn-gold d-inline-flex align-items-center gap-2"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <i className="fa-regular fa-user"></i>
                <span>{user.name}</span>
                <span className="badge bg-dark text-warning text-uppercase" style={{ fontSize: '0.65rem' }}>
                  {user.role}
                </span>
                <i className="fa-solid fa-chevron-down ms-1 small"></i>
              </button>
              <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2">
                <li>
                  <button className="dropdown-item fw-semibold" onClick={() => onNavigate('add-product')}>
                    <i className="fa-solid fa-boxes-packing me-2 text-success"></i> Seller Portal
                  </button>
                </li>
                <li>
                  <button className="dropdown-item fw-semibold" onClick={() => onNavigate('cart')}>
                    <i className="fa-solid fa-receipt me-2 text-warning"></i> Active Cart ({cartCount})
                  </button>
                </li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button className="dropdown-item text-danger fw-semibold" onClick={onLogout}>
                    <i className="fa-solid fa-right-from-bracket me-2"></i> Log Out
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
