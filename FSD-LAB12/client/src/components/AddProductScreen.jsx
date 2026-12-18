import { useState } from 'react';

const PRESET_IMAGES = [
  'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80',
];

export default function AddProductScreen({ onCreateProduct, onBackToStore }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Ceramics');
  const [price, setPrice] = useState('45');
  const [originalPrice, setOriginalPrice] = useState('55');
  const [stock, setStock] = useState('10');
  const [imageUrl, setImageUrl] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(PRESET_IMAGES[0]);
  const [description, setDescription] = useState('');
  const [isNewBadge, setIsNewBadge] = useState(true);

  const previewImage = imageUrl.trim() || selectedPreset;

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericPrice = parseFloat(price);
    if (title.trim().length < 2 || isNaN(numericPrice) || numericPrice <= 0) return;

    onCreateProduct({
      name: title.trim(),
      category,
      price: numericPrice,
      originalPrice: originalPrice ? parseFloat(originalPrice) : null,
      stock: parseInt(stock, 10) || 1,
      image: previewImage,
      description: description.trim(),
      badge: isNewBadge ? 'NEW ARRIVAL' : null,
      rating: '5.0',
    });
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h2 className="fw-bold mb-1" style={{ color: 'var(--emerald-dark)' }}>
            <i className="fa-solid fa-folder-plus text-warning me-2"></i>Seller Inventory Portal
          </h2>
          <p className="text-muted mb-0">Create and publish a new item directly to the storefront &amp; NestJS API.</p>
        </div>
        <button type="button" className="btn-outline-sage" onClick={onBackToStore}>
          <i className="fa-solid fa-arrow-left me-1"></i> Back to Store
        </button>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <form className="portal-card p-4" onSubmit={handleSubmit}>
            <h6 className="fw-bold mb-3 text-uppercase text-muted small">
              <i className="fa-solid fa-circle-info me-1 text-success"></i> Basic Product Details
            </h6>
            <div className="row g-3 mb-4">
              <div className="col-md-7">
                <label className="form-label small fw-semibold">Product Title *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Handcrafted Stoneware Bowl"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  minLength={2}
                />
              </div>
              <div className="col-md-5">
                <label className="form-label small fw-semibold">Category *</label>
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Ceramics">Ceramics</option>
                  <option value="Aromatherapy">Aromatherapy</option>
                  <option value="Textiles">Textiles</option>
                  <option value="Botanicals">Botanicals</option>
                </select>
              </div>
            </div>

            <h6 className="fw-bold mb-3 text-uppercase text-muted small">
              <i className="fa-solid fa-tag me-1 text-warning"></i> Pricing &amp; Stock
            </h6>
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Price ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="form-control"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Original Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Stock Quantity *</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  required
                />
              </div>
            </div>

            <h6 className="fw-bold mb-3 text-uppercase text-muted small">
              <i className="fa-regular fa-image me-1 text-success"></i> Product Imagery
            </h6>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Image URL (optional — or pick a preset below)</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://images.unsplash.com/..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold d-block">Or Select a Preset</label>
              <div className="d-flex gap-2 flex-wrap">
                {PRESET_IMAGES.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`Preset ${idx + 1}`}
                    onClick={() => {
                      setSelectedPreset(img);
                      setImageUrl('');
                    }}
                    className={`preset-thumb ${!imageUrl && selectedPreset === img ? 'selected' : ''}`}
                  />
                ))}
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Description</label>
              <textarea
                rows="3"
                className="form-control"
                placeholder="Describe artisan craftsmanship, materials, dimensions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              ></textarea>
            </div>

            <div className="form-check form-switch mb-4">
              <input
                className="form-check-input"
                type="checkbox"
                id="newBadgeSwitch"
                checked={isNewBadge}
                onChange={(e) => setIsNewBadge(e.target.checked)}
              />
              <label className="form-check-label small fw-semibold" htmlFor="newBadgeSwitch">
                Mark as NEW ARRIVAL
              </label>
            </div>

            <button type="submit" className="btn-gold w-100 py-2">
              <i className="fa-solid fa-cloud-arrow-up me-2"></i> Publish to Storefront &amp; NestJS Backend
            </button>
          </form>
        </div>

        <div className="col-lg-4">
          <div className="small fw-bold text-uppercase text-muted mb-2">
            <i className="fa-regular fa-eye me-1"></i> Storefront Card — Live Preview
          </div>
          <div className="product-card" style={{ height: 'auto' }}>
            <div className="product-img-box">
              {isNewBadge && <span className="product-badge badge-gold">NEW ARRIVAL</span>}
              <img src={previewImage} alt="Live Preview" />
            </div>
            <div className="p-3">
              <small className="text-muted fw-semibold">{category} • Artisan Collection</small>
              <h5 className="fw-bold mt-1 mb-1">{title.trim() || 'Handcrafted Item Name'}</h5>
              <div className="small text-warning mb-3">
                <i className="fa-solid fa-star"></i> 5.0 (New)
              </div>
              <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                <div>
                  <span className="fw-bold fs-5">${Number(price || 0).toFixed(2)}</span>
                  {originalPrice && (
                    <small className="text-muted text-decoration-line-through ms-2">
                      ${Number(originalPrice).toFixed(2)}
                    </small>
                  )}
                </div>
                <span className="btn-sage btn-sm">+ Add</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
