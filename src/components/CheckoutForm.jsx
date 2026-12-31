import { useRef, useState } from 'react'
import { placeOrder } from '../services/orderService.js'
import { formatRupees } from '../utils/formatRupees.js'

function CheckoutForm({ items, total, onCancel, onSuccess, onSubmittingChange }) {
  const [customerName, setCustomerName] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const requestInFlight = useRef(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (requestInFlight.current || items.length === 0) return

    const cleanName = customerName.trim()
    if (!cleanName) {
      setErrorMessage('Please enter your name to continue.')
      return
    }

    requestInFlight.current = true
    setIsSubmitting(true)
    onSubmittingChange(true)
    setErrorMessage('')
    try {
      const order = await placeOrder({
        customerName: cleanName,
        items: items.map(({ dish, quantity }) => ({ dishId: dish.id, quantity })),
        total,
      })
      onSuccess(order)
    } catch (error) {
      setErrorMessage(error.message || 'We could not place your order. Please try again.')
    } finally {
      requestInFlight.current = false
      setIsSubmitting(false)
      onSubmittingChange(false)
    }
  }

  return (
    <form className="checkout-form" onSubmit={handleSubmit}>
      <div className="cart-panel-heading checkout-heading">
        <div>
          <span className="eyebrow eyebrow-dark"><span /> CHECKOUT</span>
          <h2 id="cart-title">Your details</h2>
        </div>
        <button className="cart-close" type="button" onClick={onCancel} disabled={isSubmitting} aria-label="Back to your order">×</button>
      </div>
      <label className="checkout-label" htmlFor="customer-name">Your name</label>
      <input
        id="customer-name"
        className="checkout-input"
        type="text"
        name="customerName"
        value={customerName}
        maxLength={120}
        autoComplete="name"
        required
        onChange={(event) => setCustomerName(event.target.value)}
        placeholder="Enter your name"
      />
      <p className="checkout-total-line">Order total <strong>Rs. {formatRupees(total)}</strong></p>
      {errorMessage && <p className="checkout-error" role="alert">{errorMessage}</p>}
      <div className="checkout-actions">
        <button className="checkout-back" type="button" onClick={onCancel} disabled={isSubmitting}>Back to order</button>
        <button className="checkout-submit" type="submit" disabled={isSubmitting || items.length === 0}>
          {isSubmitting ? 'Placing order…' : 'Place order'}
        </button>
      </div>
    </form>
  )
}

export default CheckoutForm
