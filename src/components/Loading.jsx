function Loading() {
  return <div className="dish-grid" aria-label="Loading menu" aria-busy="true">{Array.from({ length: 4 }, (_, index) => <div className="dish-skeleton" key={index}><div className="skeleton-media" /><div className="skeleton-line skeleton-line-short" /><div className="skeleton-line skeleton-line-title" /><div className="skeleton-line skeleton-line-body" /><div className="skeleton-line skeleton-line-price" /></div>)}</div>
}

export default Loading