// Показывает название, жанр и оценку фильма.
function FilmCard({ title, genre, rating, onDelete }) {
  return (
    <article className="rounded-large border border-card-outline bg-card p-4 shadow-level-1 [overflow-wrap:anywhere]">
      <h2 className="text-title font-bold">{title}</h2>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-label">
        <span className="rounded-medium bg-surface-container px-2 py-2">{genre}</span>
        <span className="rounded-medium bg-rating-surface px-2 py-2 text-rating-text">
          {rating === null || rating === undefined ? 'Не оценено' : <><span className="text-star">★</span> {rating} / 10</>}
        </span>
      </div>
      <button type="button" className="mt-2 min-h-11 rounded-medium bg-surface-container px-4 font-bold" onClick={onDelete}>
        Удалить
      </button>
    </article>
  )
}

export default FilmCard
