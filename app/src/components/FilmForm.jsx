import { useRef, useState } from 'react'

// Показывает форму добавления фильма.
function FilmForm({ onAdd }) {
  const [title, setTitle] = useState('')
  const [genre, setGenre] = useState('')
  const [rating, setRating] = useState('')
  const [errors, setErrors] = useState({})
  const titleRef = useRef(null)
  const genreRef = useRef(null)
  const ratingRef = useRef(null)

  // Проверяет поля и передаёт фильм в список.
  function handleSubmit(e) {
    e.preventDefault()
    const cleanTitle = title.trim()
    const cleanGenre = genre.trim()
    const ratingNumber = Number(rating)
    const nextErrors = {}

    if (!cleanTitle) {
      nextErrors.title = 'Введите название фильма.'
    }
    if (!cleanGenre) {
      nextErrors.genre = 'Введите жанр фильма.'
    }
    if (rating !== '' && (Number.isNaN(ratingNumber) || ratingNumber < 1 || ratingNumber > 10)) {
      nextErrors.rating = 'Введите оценку от 1 до 10.'
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      if (nextErrors.title) titleRef.current.focus()
      else if (nextErrors.genre) genreRef.current.focus()
      else ratingRef.current.focus()
      return
    }

    onAdd({
      title: cleanTitle[0].toLocaleUpperCase('ru-RU') + cleanTitle.slice(1),
      genre: cleanGenre,
      rating: rating === '' ? null : ratingNumber,
    })
    setTitle('')
    setGenre('')
    setRating('')
    setErrors({})
  }

  return (
    <form className="my-4 grid gap-4 rounded-large border border-card-outline bg-card p-4 shadow-level-1" onSubmit={handleSubmit} noValidate>
      <h2 className="text-title font-bold">Добавить фильм</h2>
      <label className="grid gap-2" htmlFor="film-title">
        Название
        <input ref={titleRef} id="film-title" className="min-h-11 rounded-medium border border-card-outline px-2" value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'film-title-error' : undefined} />
        {errors.title && <span id="film-title-error" role="alert">{errors.title}</span>}
      </label>
      <label className="grid gap-2" htmlFor="film-genre">
        Жанр
        <input ref={genreRef} id="film-genre" className="min-h-11 rounded-medium border border-card-outline px-2" value={genre} onChange={(e) => setGenre(e.target.value)} aria-invalid={Boolean(errors.genre)} aria-describedby={errors.genre ? 'film-genre-error' : undefined} />
        {errors.genre && <span id="film-genre-error" role="alert">{errors.genre}</span>}
      </label>
      <label className="grid gap-2" htmlFor="film-rating">
        Оценка от 1 до 10 (необязательно)
        <input ref={ratingRef} id="film-rating" type="number" min="1" max="10" className="min-h-11 rounded-medium border border-card-outline px-2" value={rating} onChange={(e) => setRating(e.target.value)} aria-invalid={Boolean(errors.rating)} aria-describedby={errors.rating ? 'film-rating-error' : undefined} />
        {errors.rating && <span id="film-rating-error" role="alert">{errors.rating}</span>}
      </label>
      <button type="submit" className="min-h-11 rounded-medium bg-surface-container px-4 font-bold">Добавить фильм</button>
    </form>
  )
}

export default FilmForm
