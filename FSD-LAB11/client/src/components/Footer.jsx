import { useState } from 'react';

export default function Footer({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer>
      <div className="container">
        <div className="row g-4 mb-4">
          <div className="col-lg-4 col-md-6">
            <div className="footer-brand mb-3">
              <i className="fa-solid fa-seedling text-warning me-2"></i>VERDANT <span>&amp; Co.</span>
            </div>
            <p className="small opacity-75 pe-lg-4">
              Ethically crafted organic decor, artisan pottery, and sustainable
              home accessories made to enrich modern life.
            </p>
          </div>
          <div className="col-lg-2 col-6">
            <h5>Explore</h5>
            <ul>
              <li><a onClick={() => onNavigate('store')}>Store Showcase</a></li>
              <li><a onClick={() => onNavigate('add-product')}>Admin Portal</a></li>
              <li><a onClick={() => onNavigate('cart')}>Active Cart</a></li>
            </ul>
          </div>
          <div className="col-lg-2 col-6">
            <h5>Help</h5>
            <ul>
              <li><a onClick={() => onNavigate('checkout')}>Shipping &amp; Orders</a></li>
              <li><a onClick={() => onNavigate('auth')}>Account &amp; Roles</a></li>
              <li><a onClick={() => onNavigate('store')}>Eco Certification</a></li>
            </ul>
          </div>
          <div className="col-lg-4">
            <h5>Newsletter</h5>
            <p className="small opacity-75">Subscribe for early releases and sustainable living guides.</p>
            {subscribed ? (
              <div className="text-warning small fw-semibold">
                <i className="fa-solid fa-circle-check me-1"></i> Welcome to the Verdant Journal!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="input-group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control"
                  placeholder="Enter your email..."
                  style={{
                    borderRadius: '8px 0 0 8px',
                    border: '1px solid rgba(255,255,255,0.15)',
                    background: 'rgba(255,255,255,0.08)',
                    color: '#fff',
                  }}
                  required
                />
                <button className="btn-gold" type="submit" style={{ borderRadius: '0 8px 8px 0' }}>
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
        <div className="border-top border-secondary pt-3 text-center small opacity-75">
          © 2026 VERDANT &amp; CO. — Full-Stack React + NestJS Engine
        </div>
      </div>
    </footer>
  );
}
