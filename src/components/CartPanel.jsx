import { useState } from 'react'
import CheckoutForm from './CheckoutForm.jsx'
import { useCart } from '../context/CartContext.jsx'
import { formatRupees } from '../utils/formatRupees.js'

function CartPanel({ isOpen, onClose }) {
  const { items, cartTotal, setQuantity, removeDish, clearCart } = useCart()
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [placedOrder, setPlacedOrder] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isOpen) return null

  function finishOrder(order) {
    clearCart()
    setIsCheckingOut(false)
    setPlacedOrder(order)
  }

  function closePanel() {
    if (isSubmitting) return
    setPlacedOrder(null)
    setIsCheckingOut(false)
    onClose()
  }

  return (
    <div className="cart-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) closePanel() }}>
      <aside className="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        {placedOrder ? (
          <div className="order-confirmation" role="status">
            <span className="confirmation-check" aria-hidden="true">✓</span>
            <span className="eyebrow eyebrow-dark"><span /> ORDER CONFIRMED</span>
            <h2 id="cart-title">Thank you!</h2>
            <p>Your order has been sent to our kitchen.</p>
            <strong className="confirmation-number">Order #{placedOrder.id} placed!</strong>
            <button className="checkout-submit confirmation-close" type="button" onClick={closePanel}>Continue browsing</button>
          </div>
        ) : isCheckingOut ? (
          <CheckoutForm
            items={items}
            total={cartTotal}
            onCancel={() => setIsCheckingOut(false)}
            onSuccess={finishOrder}
            onSubmittingChange={setIsSubmitting}
          />
        ) : (
          <>
            <div className="cart-panel-heading">
              <div>
                <span className="eyebrow eyebrow-dark"><span /> YOUR SELECTION</span>
                <h2 id="cart-title">My Order</h2>
              </div>
              <button className="cart-close" type="button" onClick={closePanel} aria-label="Close your order">×</button>
            </div>
            {items.length === 0 ? (
              <div className="cart-empty" role="status">
                <span className="cart-empty-mark" aria-hidden="true">＋</span>
                <h3>Your order is waiting to begin.</h3>
                <p>Add a dish from the menu and it will appear here.</p>
                <button className="checkout-submit" type="button" onClick={closePanel}>Continue browsing</button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {items.map(({ dish, quantity }) => (
                    <article className="cart-item" key={dish.id}>
                      <div className="cart-item-info">
                        <h3>{dish.name}</h3>
                        <p>Rs. {formatRupees(dish.price)} each</p>
                        <strong>Rs. {formatRupees(Number(dish.price) * quantity)}</strong>
                      </div>
                      <div className="cart-item-controls">
                        <div className="quantity-control" aria-label={`${dish.name} quantity`}>
                          <button type="button" onClick={() => setQuantity(dish.id, quantity - 1)} disabled={quantity <= 1} aria-label={`Decrease ${dish.name} quantity`}>−</button>
                          <span aria-live="polite">{quantity}</span>
                          <button type="button" onClick={() => setQuantity(dish.id, quantity + 1)} disabled={quantity >= 99} aria-label={`Increase ${dish.name} quantity`}>+</button>
                        </div>
                        <button className="cart-remove" type="button" onClick={() => removeDish(dish.id)}>Remove</button>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="cart-summary">
                  <span>Total <strong>Rs. {formatRupees(cartTotal)}</strong></span>
                  <button className="checkout-submit" type="button" onClick={() => setIsCheckingOut(true)}>Continue to checkout</button>
                </div>
              </>
            )}
          </>
        )}
      </aside>
    </div>
  )
}

export default CartPanel
