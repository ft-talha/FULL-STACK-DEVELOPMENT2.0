import { useState } from 'react';

const CATEGORIES = ['All Items', 'Ceramics', 'Aromatherapy', 'Textiles', 'Botanicals'];

export default function StoreScreen({
  products,
  searchQuery,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onDeleteProduct,
  onNavigate,
  isAdmin,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All Items');

  const visibleProducts = products.filter((p) => {
    const matchesCat = selectedCategory === 'All Items' || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <main className="container py-4">
      <section className="hero-card p-4 p-md-5 mb-5">
        <div className="row align-items-center gy-4 position-relative">
          <div className="col-lg-7">
            <span
              className="badge badge-gold px-3 py-2 rounded-pill mb-3 text-uppercase"
              style={{ letterSpacing: '1px', fontSize: '0.72rem' }}
            >
              <i className="fa-solid fa-award me-1"></i> Sustainable Collection 2026
            </span>
            <h1 className="display-5 fw-bold mb-3">
              Elevate Your Space with Organic Living
            </h1>
            <p className="lead mb-4 text-light opacity-90" style={{ maxWidth: '520px' }}>
              Ethically crafted ceramics, botanical soy scents, and pure linen textiles
              tailored for tranquil modern sanctuaries.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <a href="#products-anchor" className="btn-gold btn-lg px-4 text-decoration-none">
                Shop Collection <i className="fa-solid fa-arrow-down ms-2"></i>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('add-product')}
                className="btn btn-outline-light btn-lg px-4"
              >
                <i className="fa-solid fa-plus me-1"></i> List New Product
              </button>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-4 mt-4 pt-2 small opacity-90">
              <div><i className="fa-solid fa-truck-fast text-warning me-1"></i> Free Shipping Over $75</div>
              <div><i className="fa-solid fa-leaf text-success me-1"></i> 100% Eco-Certified</div>
              <div><i className="fa-solid fa-rotate-left text-info me-1"></i> 30-Day Returns</div>
            </div>
          </div>

          <div className="col-lg-5 text-center d-none d-lg-block">
            <img
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=700&q=80"
              alt="Luxe living space"
              className="hero-img"
            />
          </div>
        </div>
      </section>

      <section id="products-anchor">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
          <div>
            <h2 className="fw-bold mb-1" style={{ color: 'var(--emerald-dark)' }}>
              Handcrafted Essentials
            </h2>
            <p className="text-muted mb-0">Discover top organic creations curated for your home.</p>
          </div>
        </div>

        <div className="d-flex gap-2 overflow-auto pb-2 mb-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`cat-btn ${selectedCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {visibleProducts.length === 0 ? (
          <div className="portal-card p-5 text-center text-muted mb-5">
            No products found matching your current filter.
          </div>
        ) : (
          <div className="row g-4 mb-5">
            {visibleProducts.map((product) => {
              const isLiked = wishlist.includes(product.id);
              return (
                <div key={product.id} className="col-sm-6 col-lg-4">
                  <div className="product-card">
                    <div className="product-img-box">
                      {product.badge && (
                        <span className="product-badge badge-gold">{product.badge}</span>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        className={`wish-toggle ${isLiked ? 'liked' : ''}`}
                        aria-label="Toggle Wishlist"
                      >
                        <i className={`${isLiked ? 'fa-solid' : 'fa-regular'} fa-heart`}></i>
                      </button>
                      <img src={product.image} alt={product.name} />
                    </div>

                    <div className="p-3 d-flex flex-column flex-grow-1">
                      <small className="text-muted fw-semibold">{product.category || 'Ceramics'}</small>
                      <h5 className="fw-bold mt-1 mb-1" style={{ color: 'var(--emerald-dark)' }}>
                        {product.name}
                      </h5>
                      <div className="small text-warning mb-2">
                        <i className="fa-solid fa-star"></i> {product.rating || '4.9'} (Verified)
                      </div>

                      <div className="d-flex align-items-center justify-content-between mt-auto pt-2 border-top">
                        <div>
                          <span className="fw-bold fs-5" style={{ color: 'var(--emerald-dark)' }}>
                            ${Number(product.price).toFixed(2)}
                          </span>
                          {product.originalPrice && (
                            <small className="text-muted text-decoration-line-through ms-2">
                              ${Number(product.originalPrice).toFixed(2)}
                            </small>
                          )}
                        </div>

                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            className="btn-sage btn-sm"
                            onClick={() => onAddToCart(product)}
                          >
                            + Add
                          </button>
                          {isAdmin && product.backendId && (
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => onDeleteProduct(product)}
                              title="Delete from NestJS Backend"
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="my-5 pt-4" id="testimonials">
        <div className="text-center mb-5">
          <span className="badge badge-gold px-3 py-2 rounded-pill mb-2">LOVED BY 10,000+ HOMES</span>
          <h2 className="fw-bold" style={{ color: 'var(--emerald-dark)' }}>Customer Impressions</h2>
          <p className="text-muted">Authentic feedback from verified buyers of Verdant &amp; Co.</p>
        </div>

        <div className="row g-4">
          <div className="col-md-4">
            <div className="testimonial-card">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="text-warning small">
                  <i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i>
                </div>
                <span className="badge bg-success-subtle text-success border rounded-pill">Verified</span>
              </div>
              <p className="fst-italic text-secondary mb-4">
                "The Lavender Soy Candle turned my home into a spa. Packaged in 100% plastic-free materials."
              </p>
              <div className="d-flex align-items-center gap-3 pt-3 border-top">
                <div className="avatar-circle">EM</div>
                <div>
                  <h6 className="fw-bold mb-0">Elena Martinez</h6>
                  <small className="text-muted">Verified Buyer</small>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="testimonial-card">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="text-warning small">
                  <i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i>
                </div>
                <span className="badge bg-success-subtle text-success border rounded-pill">Verified</span>
              </div>
              <p className="fst-italic text-secondary mb-4">
                "The Earth Ceramic Vase is breathtaking. Outstanding weight and texture. Will definitely buy again."
              </p>
              <div className="d-flex align-items-center gap-3 pt-3 border-top">
                <div className="avatar-circle">DK</div>
                <div>
                  <h6 className="fw-bold mb-0">David K.</h6>
                  <small className="text-muted">Verified Buyer</small>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="testimonial-card">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="text-warning small">
                  <i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star-half-stroke"></i>
                </div>
                <span className="badge bg-success-subtle text-success border rounded-pill">Verified</span>
              </div>
              <p className="fst-italic text-secondary mb-4">
                "Extremely soft organic linen blanket. Prompt delivery and supreme texture that elevated my living room."
              </p>
              <div className="d-flex align-items-center gap-3 pt-3 border-top">
                <div className="avatar-circle">SH</div>
                <div>
                  <h6 className="fw-bold mb-0">Sophia Harness</h6>
                  <small className="text-muted">Verified Buyer</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
