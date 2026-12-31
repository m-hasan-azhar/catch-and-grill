import { useEffect, useMemo, useState } from 'react'
import Header, { Brand } from '../components/Header.jsx'
import CategoryFilter from '../components/CategoryFilter.jsx'
import MenuGrid from '../components/MenuGrid.jsx'
import Loading from '../components/Loading.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import CartPanel from '../components/CartPanel.jsx'
import { getMenu } from '../services/menuService.js'

const ALL_CATEGORIES = 'All dishes'
const CATEGORIES = ['Fried Seafood', 'Grilled Seafood', 'Seafood Rice', 'Seafood Specials']

function HeroArtwork() {
  return <div className="hero-artwork" aria-hidden="true"><div className="art-orbit art-orbit-one" /><div className="art-orbit art-orbit-two" /><svg className="hero-plate" viewBox="0 0 440 440"><circle cx="220" cy="220" r="207" fill="#e5f1ed" /><circle cx="220" cy="220" r="170" fill="#fffefa" /><circle cx="220" cy="220" r="150" fill="#f7f4eb" stroke="#d6e5df" strokeWidth="2" /><circle cx="220" cy="220" r="137" fill="none" stroke="#e6ece7" strokeWidth="1.5" /><path d="M116 211c14-43 48-64 87-53 17 5 25 19 32 31 11-16 28-25 46-21 26 5 40 29 36 54-4 26-28 43-55 36-18-5-30-16-37-32-10 21-28 37-54 37-36 0-64-20-55-52Z" fill="#d96643" /><path d="M139 199c14-24 34-32 55-25m44 31c13-17 28-21 43-17m-90 40c19-13 37-11 51 1m-92-18 16 9-17 10m146-29 16 9-18 10" fill="none" stroke="#f6c292" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" /><path d="M263 130c0-20 17-36 17-53 17 18 24 34 20 48 13-8 20-21 17-35 26 29 15 60-10 71-19 8-38-7-44-31Z" fill="#27bfaf" /><path d="M130 286c13-20 27-24 42-10-5 18-18 28-38 29m11-17-15 19m118 26c10-18 25-22 41-10-4 18-19 27-39 26m13-16-14 20" fill="#95ad75" /><circle cx="308" cy="262" r="24" fill="#f1c86e" /><path d="M308 240v44m-22-22h44m-37-16 31 31m0-31-31 31" stroke="#fff4d7" strokeWidth="2" /><circle cx="145" cy="147" r="5" fill="#e4b763" /><circle cx="322" cy="168" r="4" fill="#e4b763" /><circle cx="180" cy="316" r="4" fill="#e4b763" /></svg><span className="art-caption art-caption-top">FROM THE COAST</span><span className="art-caption art-caption-bottom">TO YOUR TABLE</span><span className="art-stamp"><b>FRESH</b><small>BY THE SEA</small></span></div>
}

function Hero({ dishCount, categoryCount }) {
  return <section className="hero" aria-labelledby="hero-title"><div className="hero-copy"><div className="eyebrow"><span /> GOOD FOOD. GOOD CATCH.</div><h1 id="hero-title">A little taste<br />of the <em>coast.</em></h1><p>Fresh seafood, a lively grill, and all the flavours that bring everyone to the table.</p><a className="hero-link" href="#menu">Explore the menu <span aria-hidden="true">↓</span></a><div className="hero-meta"><span><strong>{dishCount}</strong> dishes</span><i /><span><strong>{categoryCount}</strong> ways to dive in</span></div></div><HeroArtwork /><div className="hero-corner-note">CATCH OF THE DAY<br /><strong>COOKED YOUR WAY</strong></div></section>
}

function MenuHeading({ dishCount }) {
  return <div className="menu-heading" id="our-kitchen"><div><div className="eyebrow eyebrow-dark"><span /> MADE FOR SEAFOOD LOVERS</div><h2 id="menu-title">Find your <em>favourite.</em></h2></div><p className="menu-intro">From golden, crispy bites to smoky grill favourites, there’s a little something for every appetite.</p><span className="menu-total">{dishCount} <small>ON THE MENU</small></span></div>
}

function EmptyState({ filtered = false, onShowAll }) {
  return <div className="menu-message empty-message" role="status"><span className="message-icon empty-icon" aria-hidden="true">✳</span><div><h3>{filtered ? 'Nothing in this category just yet.' : 'The menu is being prepared.'}</h3><p>{filtered ? 'Take a look at all the dishes we have on offer.' : 'Check back soon to see what’s fresh from our kitchen.'}</p>{filtered && <button className="retry-button" type="button" onClick={onShowAll}>Show all dishes <span aria-hidden="true">↗</span></button>}</div></div>
}

function SiteFooter() {
  return <footer className="site-footer"><Brand /><span>GOOD FOOD, GOOD CATCH. <i>© CATCH &amp; GRILL</i></span><a href="#top">Back to top ↑</a></footer>
}

function Home() {
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [dishes, setDishes] = useState([])
  const [loadState, setLoadState] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function loadMenu() {
      try {
        const menu = await getMenu({ signal: controller.signal })
        setDishes(menu)
        setLoadState('ready')
      } catch (error) {
        if (error.name === 'AbortError') return
        setErrorMessage('We could not connect to the menu right now. Please check the server and try again.')
        setLoadState('error')
      }
    }
    loadMenu()
    return () => controller.abort()
  }, [retryCount])

  function retryMenu() {
    setLoadState('loading')
    setErrorMessage('')
    setRetryCount((count) => count + 1)
  }

  const categories = useMemo(() => [{ name: ALL_CATEGORIES, count: dishes.length }, ...CATEGORIES.map((name) => ({ name, count: dishes.filter((dish) => dish.category === name).length }))], [dishes])
  const visibleDishes = selectedCategory === ALL_CATEGORIES ? dishes : dishes.filter((dish) => dish.category === selectedCategory)

  return <><Header onCartClick={() => setIsCartOpen(true)} /><main><div className="page-shell"><Hero dishCount={dishes.length} categoryCount={CATEGORIES.length} /><section className="menu-section" id="menu" aria-labelledby="menu-title"><MenuHeading dishCount={dishes.length} /><div className="menu-tools"><CategoryFilter categories={categories} selectedCategory={selectedCategory} onSelect={setSelectedCategory} /><span className="menu-count">{visibleDishes.length} {visibleDishes.length === 1 ? 'dish' : 'dishes'}</span></div>{loadState === 'loading' && <Loading />}{loadState === 'error' && <ErrorMessage message={errorMessage} onRetry={retryMenu} />}{loadState === 'ready' && dishes.length === 0 && <EmptyState />}{loadState === 'ready' && dishes.length > 0 && visibleDishes.length === 0 && <EmptyState filtered onShowAll={() => setSelectedCategory(ALL_CATEGORIES)} />}{loadState === 'ready' && visibleDishes.length > 0 && <MenuGrid dishes={visibleDishes} />}</section></div></main><SiteFooter /><CartPanel isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} /></>
}

export default Home
