export default function CartScreen({ cart, onUpdateQty, onRemove, onProceedCheckout, onBackToStore }) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 75 || subtotal === 0 ? 0 : 12;
  const total = subtotal + shipping;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1" style={{ color: 'var(--emerald-dark)' }}>
            <i className="fa-solid fa-bag-shopping text-warning me-2"></i>Your Shopping Bag
          </h2>
          <p className="text-muted mb-0">Free carbon-neutral shipping on orders over $75.</p>
        </div>
        <button type="button" className="btn-outline-sage" onClick={onBackToStore}>
          Continue Shopping
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="portal-card p-5 text-center">
          <i className="fa-solid fa-basket-shopping fa-3x text-muted mb-3"></i>
          <h4>Your Verdant bag is currently empty</h4>
          <p className="text-muted">Explore handcrafted ceramics, soy candles, and organic linen.</p>
          <button type="button" className="btn-gold mt-2" onClick={onBackToStore}>
            Explore Collection
          </button>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="portal-card p-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="d-flex flex-wrap align-items-center justify-content-between gap-3 py-3 border-bottom"
                >
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '12px' }}
                    />
                    <div>
                      <small className="text-muted">{item.category}</small>
                      <h6 className="fw-bold mb-1">{item.name}</h6>
                      <span className="fw-semibold text-success">${Number(item.price).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => onUpdateQty(item.id, -1)}
                    >
                      -
                    </button>
                    <span className="fw-bold px-2">{item.qty}</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => onUpdateQty(item.id, 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger ms-2"
                      onClick={() => onRemove(item.id)}
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="portal-card p-4">
              <h5 className="fw-bold mb-3">Order Summary</h5>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Subtotal</span>
                <span className="fw-semibold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">Eco Shipping</span>
                <span className="fw-semibold text-success">
                  {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-bold mb-4">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <button type="button" className="btn-gold w-100 py-2" onClick={onProceedCheckout}>
                Proceed to Checkout <i className="fa-solid fa-arrow-right ms-2"></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
