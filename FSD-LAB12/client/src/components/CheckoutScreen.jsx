import { useState } from 'react';

export default function CheckoutScreen({ cart, orders, onPlaceOrder, onBackToStore }) {
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Islamabad');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 75 || subtotal === 0 ? 0 : 12;
  const total = subtotal + shipping;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    onPlaceOrder({ customerName: fullName, address, city, total });
    setFullName('');
    setAddress('');
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="portal-card p-4">
            <h3 className="fw-bold mb-3" style={{ color: 'var(--emerald-dark)' }}>
              <i className="fa-solid fa-credit-card text-warning me-2"></i>Checkout &amp; Delivery
            </h3>

            {cart.length === 0 ? (
              <div className="alert alert-success">
                Your order has been processed! View your recent confirmations on the right or return to the store.
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Recipient Full Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Talha Ahmed"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Shipping Address *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="House 14, Street 7, F-7/2"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label small fw-semibold">City *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-gold w-100 py-2">
                  Confirm Order (${total.toFixed(2)})
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="portal-card p-4">
            <h5 className="fw-bold mb-3">Confirmed Orders ({orders.length})</h5>
            {orders.length === 0 ? (
              <p className="text-muted small">No orders submitted yet in this session.</p>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} className="p-3 mb-2 rounded border bg-white">
                  <div className="d-flex justify-content-between fw-bold">
                    <span>Order #{ord.id}</span>
                    <span className="text-success">${ord.total.toFixed(2)}</span>
                  </div>
                  <small className="text-muted d-block">
                    {ord.customerName} • {ord.city} ({ord.itemsCount} items)
                  </small>
                </div>
              ))
            )}
            <button type="button" className="btn-outline-sage w-100 mt-3" onClick={onBackToStore}>
              Back to Storefront
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
