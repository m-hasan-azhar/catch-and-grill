import { useCart } from '../context/CartContext.jsx'

function BrandMark() {
  return <svg viewBox="0 0 40 40" className="brand-mark" aria-hidden="true"><path d="M20 34V11M20 19C12 19 8 14 8 7c8 0 12 4 12 12ZM20 25c8 0 12-5 12-12-8 0-12 4-12 12Z" /><path d="M12 33h16" /></svg>
}

export function Brand() {
  return <a className="brand" href="#top" aria-label="Catch and Grill home"><BrandMark /><span className="brand-words"><strong>Catch <i>&amp;</i> Grill</strong><small>SEAFOOD KITCHEN</small></span></a>
}

function Header({ onCartClick }) {
  const { cartCount } = useCart()
  return <header className="site-header" id="top"><div className="header-inner"><Brand /><nav className="main-nav" aria-label="Main navigation"><a className="nav-link nav-link-active" href="#menu">The menu</a><a className="nav-link" href="#our-kitchen">Our kitchen</a></nav><a className="header-note" href="#menu"><span className="open-dot" /><span>SEAFOOD, MADE FRESH</span><span className="header-arrow" aria-hidden="true">↗</span></a><button className="cart-trigger" type="button" onClick={onCartClick} aria-label={`Open My Order, ${cartCount} items`}><span>My Order</span><span className="cart-badge" aria-live="polite">{cartCount}</span></button></div></header>
}

export default Header