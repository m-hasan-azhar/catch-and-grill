import { createContext, useContext, useMemo, useState } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState([])

  function addDish(dish) {
    setItems((currentItems) => {
      if (currentItems.some((item) => item.dish.id === dish.id)) return currentItems
      return [...currentItems, { dish, quantity: 1 }]
    })
  }

  function setQuantity(dishId, quantity) {
    if (!Number.isInteger(quantity)) return
    const safeQuantity = Math.max(1, Math.min(99, quantity))
    setItems((currentItems) => currentItems.map((item) => (
      item.dish.id === dishId ? { ...item, quantity: safeQuantity } : item
    )))
  }

  function removeDish(dishId) {
    setItems((currentItems) => currentItems.filter((item) => item.dish.id !== dishId))
  }

  function clearCart() {
    setItems([])
  }

  const cartCount = useMemo(() => items.reduce((count, item) => count + item.quantity, 0), [items])
  const cartTotal = useMemo(() => items.reduce((total, item) => (
    total + Math.round(Number(item.dish.price) * 100) * item.quantity
  ), 0) / 100, [items])

  const value = {
    items,
    cartCount,
    cartTotal,
    addDish,
    setQuantity,
    removeDish,
    clearCart,
    isDishInCart: (dishId) => items.some((item) => item.dish.id === dishId),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// Keep the provider and its small consumer hook together for the cart Context API.
// oxlint-disable-next-line react/only-export-components
export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('useCart must be used inside CartProvider.')
  return cart
}
