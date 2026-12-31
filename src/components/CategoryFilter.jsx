function CategoryFilter({ categories, selectedCategory, onSelect }) {
  return <div className="category-filters" role="group" aria-label="Filter dishes by category">{categories.map(({ name, count }) => <button className={`category-filter${selectedCategory === name ? ' selected' : ''}`} type="button" key={name} aria-pressed={selectedCategory === name} onClick={() => onSelect(name)}><span>{name}</span><small>{count.toString().padStart(2, '0')}</small></button>)}</div>
}

export default CategoryFilter
