import DishCard from './DishCard.jsx'

function MenuGrid({ dishes }) {
  return <div className="dish-grid">{dishes.map((dish, index) => <DishCard key={dish.id} dish={dish} index={index} />)}</div>
}

export default MenuGrid