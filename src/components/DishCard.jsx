import { useState } from 'react'
import { dishImages } from '../assets/images/dishImages.js'
import { useCart } from '../context/CartContext.jsx'
import { formatRupees } from '../utils/formatRupees.js'

function DishArtwork({ category }) {
  const slug = category.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return <div className={`dish-art dish-art-${slug}`} aria-hidden="true"><div className="dish-art-plate"><svg viewBox="0 0 120 90"><path d="M19 47c6-17 21-26 39-22 9 2 14 9 18 16 7-10 16-15 26-12 14 3 21 16 18 30-2 14-16 23-30 19-10-2-16-9-20-18-6 12-15 20-29 20-20 0-35-12-22-33Z" /><path d="m85 40 10 6-10 6M38 40l8 5-8 5" /><circle cx="77" cy="45" r="2" /></svg></div><span className="dish-art-spark dish-art-spark-one">✳</span><span className="dish-art-spark dish-art-spark-two">✳</span></div>
}

function DishCard({ dish, index }) {
  const [imageFailed, setImageFailed] = useState(false)
  const { addDish, isDishInCart } = useCart()
  const isAdded = isDishInCart(dish.id)
  const imageUrl = dishImages[dish.name] || dish.imageUrl || dish.image_url

  return <article className={`dish-card${dish.isAvailable ? '' : ' dish-card-sold-out'}`}><div className="dish-card-media">{imageUrl && !imageFailed ? <img className="dish-photo" src={imageUrl} alt={dish.name} loading="lazy" onError={() => setImageFailed(true)} /> : <DishArtwork category={dish.category} />}<span className="dish-number">{String(index + 1).padStart(2, '0')}</span>{!dish.isAvailable && <span className="sold-out-label">SOLD OUT</span>}</div><div className="dish-card-content"><div className="dish-card-kicker"><span>{dish.category}</span><span className="dish-card-dot" /><span>{dish.isAvailable ? 'Fresh today' : 'Back soon'}</span></div><h3>{dish.name}</h3><p>{dish.description || 'A Catch & Grill favourite, made fresh for you.'}</p><div className="dish-card-footer"><span className="dish-price"><small>Rs.</small> {formatRupees(dish.price)}</span><span className={`availability${dish.isAvailable ? '' : ' unavailable'}`}><i /> {dish.isAvailable ? 'Available' : 'Sold out'}</span></div><button className={`add-to-order${isAdded ? ' added' : ''}`} type="button" disabled={!dish.isAvailable || isAdded} onClick={() => addDish(dish)}>{isAdded ? 'Added to your order' : dish.isAvailable ? 'Add to order' : 'Sold out'}</button></div></article>
}

export default DishCard