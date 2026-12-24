import { useState } from 'react'
import { Button } from './ui/button.jsx'
import { Label } from './ui/label.jsx'
import FilmCard from './FilmCard.jsx'
import WatchlistCard from './WatchlistCard.jsx'

const preferencesKey = 'filmoteka.viewPreferences'

// Приводит текст к виду для поиска и сравнения.
function normalize(value) { return (value ?? '').trim().toLocaleLowerCase('ru') }

// Читает сохранённые настройки разделов.
function readPreferences() {
  try { return JSON.parse(localStorage.getItem(preferencesKey) ?? '{}') ?? {} } catch { return {} }
}

// Показывает поиск, фильтры, сортировку и карточки одного раздела.
function FilmCollection({ library, catalog, isWatchlist, onUpdate, onDelete, onWatch, onRemove }) {
  const prefix = isWatchlist ? 'watchlist' : 'watched'
  const [preferences, setPreferences] = useState(readPreferences)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [selection, setSelection] = useState(null)
  const genre = preferences[`${prefix}Genre`] ?? ''
  const rating = preferences[`${prefix}Rating`] ?? ''
  const source = preferences.watchlistSource ?? ''
  const sort = preferences[`${prefix}Sort`] ?? 'default'
  const entries = isWatchlist ? [...library.watchlistFilms.map((film) => ({ film, fromCatalog: false })), ...catalog.filter((film) => !library.watchedCatalogIds.includes(film.id)).map((film) => ({ film, fromCatalog: true }))] : library.films.map((film) => ({ film, fromCatalog: false }))
  const results = entries.filter(({ film, fromCatalog }) => normalize(film.title).includes(normalize(query)) && (!genre || normalize(film.genre ?? film.category) === genre) && (!rating || (film.rating !== null && film.rating !== undefined && Number(film.rating) >= Number(rating))) && (!isWatchlist || !source || (source === 'personal' && !fromCatalog) || (source === 'catalog' && fromCatalog)))
  results.sort((first, second) => {
    if (sort === 'title') return first.film.title.localeCompare(second.film.title, 'ru')
    if (sort === 'genre') return (first.film.genre ?? first.film.category ?? '').localeCompare(second.film.genre ?? second.film.category ?? '', 'ru')
    if (sort === 'rating-asc' || sort === 'rating-desc') {
      const a = first.film.rating; const b = second.film.rating
      if (a === null || a === undefined) return b === null || b === undefined ? 0 : 1
      if (b === null || b === undefined) return -1
      return (a - b) * (sort === 'rating-asc' ? 1 : -1)
    }
    if (sort === 'date-asc' || sort === 'date-desc') return (first.film.dateAdded ?? '').localeCompare(second.film.dateAdded ?? '') * (sort === 'date-asc' ? 1 : -1)
    return 0
  })
  const signature = JSON.stringify(results.map(({ film, fromCatalog }) => [film.id, fromCatalog, film.title, film.genre, film.rating]))
  const activeSelection = selection?.signature === signature ? selection : null
  const selected = activeSelection?.items[activeSelection.index]

  // Сохраняет выбранные настройки и сбрасывает подбор.
  function changePreferences(changes) {
    const next = { ...readPreferences(), ...changes }
    setPreferences(next); setSelection(null)
    try { localStorage.setItem(preferencesKey, JSON.stringify(next)) } catch { /* Настройки действуют до закрытия страницы. */ }
  }

  // Сбрасывает поиск и фильтры текущего раздела.
  function resetFilters() {
    setQuery('')
    changePreferences({ [`${prefix}Genre`]: '', [`${prefix}Rating`]: '', ...(isWatchlist ? { watchlistSource: '' } : {}) })
  }

  // Перемешивает подходящие фильмы без повторяющихся названий и жанров.
  function pickFilm() {
    const seen = new Set()
    const items = results.filter(({ film }) => { const key = `${normalize(film.title)}|${normalize(film.genre ?? film.category)}`; if (seen.has(key)) return false; seen.add(key); return true })
    for (let index = items.length - 1; index > 0; index -= 1) { const other = Math.floor(Math.random() * (index + 1)); [items[index], items[other]] = [items[other], items[index]] }
    if (items.length) setSelection({ signature, items, index: 0 })
  }

  const selectClass = 'min-h-11 min-w-0 w-full rounded-medium border border-input bg-background px-4'
  const genres = [...new Set([...entries.map(({ film }) => film.genre ?? film.category), ...library.customGenres.map((item) => item.name)].filter(Boolean).map(normalize))].sort((a, b) => a.localeCompare(b, 'ru'))

  return <section className="mt-8" aria-labelledby={`${prefix}-heading`}><h2 id={`${prefix}-heading`} className="text-center text-title font-bold">{isWatchlist ? 'Фильмы в планах' : 'Мои фильмы'}</h2>
    <div className="mt-4 flex flex-wrap items-end gap-2 sm:flex-nowrap"><div className="grid min-w-0 flex-[1_1_12rem] gap-2"><Label htmlFor={`${prefix}-sort`}>Сортировка</Label><select id={`${prefix}-sort`} className={selectClass} value={sort} onChange={(e) => changePreferences({ [`${prefix}Sort`]: e.target.value })}><option value="default">По умолчанию</option><option value="title">По названию А–Я</option><option value="genre">По жанру А–Я</option><option value="rating-asc">Сначала низкая оценка</option><option value="rating-desc">Сначала высокая оценка</option>{!isWatchlist && <><option value="date-desc">Сначала новые по дате</option><option value="date-asc">Сначала старые по дате</option></>}</select></div><Button variant="outline" className="min-h-11" aria-expanded={searchOpen} onClick={() => setSearchOpen(!searchOpen)}>Поиск</Button></div>
    {searchOpen && <div className="mt-2 grid gap-4 rounded-large border border-card-outline bg-card p-4"><div className="grid gap-2"><Label htmlFor={`${prefix}-search`}>Поиск по названию</Label><input id={`${prefix}-search`} type="search" className={selectClass} value={query} onChange={(e) => { setQuery(e.target.value); setSelection(null) }} /></div><div className="grid gap-2 sm:grid-cols-3"><div className="grid gap-2"><Label htmlFor={`${prefix}-genre`}>Жанр</Label><select id={`${prefix}-genre`} className={selectClass} value={genre} onChange={(e) => changePreferences({ [`${prefix}Genre`]: e.target.value })}><option value="">Все жанры</option>{genres.map((item) => <option key={item} value={item}>{item[0].toLocaleUpperCase('ru') + item.slice(1)}</option>)}</select></div><div className="grid gap-2"><Label htmlFor={`${prefix}-rating`}>{isWatchlist ? 'Рейтинг Кинопоиска' : 'Моя оценка'}</Label><select id={`${prefix}-rating`} className={selectClass} value={rating} onChange={(e) => changePreferences({ [`${prefix}Rating`]: e.target.value })}><option value="">Любая оценка</option>{Array.from({ length: 10 }, (_, index) => index + 1).map((number) => <option key={number} value={String(number)}>От {number}</option>)}</select></div>{isWatchlist && <div className="grid gap-2"><Label htmlFor="watchlist-source">Источник</Label><select id="watchlist-source" className={selectClass} value={source} onChange={(e) => changePreferences({ watchlistSource: e.target.value })}><option value="">Все фильмы</option><option value="personal">Свои фильмы</option><option value="catalog">Подборка Кинопоиска</option></select></div>}</div><Button variant="outline" className="min-h-11 justify-self-start" onClick={resetFilters}>Сбросить фильтры</Button></div>}
    {isWatchlist && <div className="mt-4"><Button className="min-h-11 bg-film-primary text-on-film-primary" disabled={!results.length} onClick={pickFilm}>Подобрать фильм</Button>{selected && <div className="mt-2 grid gap-2"><WatchlistCard film={selected.film} fromCatalog={selected.fromCatalog} onWatch={onWatch} onRemove={onRemove} />{activeSelection.index + 1 === activeSelection.items.length ? <><p role="status">Все варианты показаны</p><Button variant="outline" className="min-h-11 justify-self-start" onClick={pickFilm}>Подобрать заново</Button></> : <Button variant="outline" className="min-h-11 justify-self-start" onClick={() => setSelection({ ...activeSelection, index: activeSelection.index + 1 })}>Другой фильм</Button>}</div>}</div>}
    {results.length === 0 ? <p role="status" className="mt-4 text-center">{entries.length === 0 ? 'Фильмов пока нет.' : 'Фильмы не найдены'}</p> : <ul className="mt-4 grid list-none gap-2 p-0">{results.map(({ film, fromCatalog }) => <li key={`${fromCatalog ? 'catalog' : 'own'}-${film.id}`}>{isWatchlist ? <WatchlistCard film={film} fromCatalog={fromCatalog} onWatch={onWatch} onRemove={onRemove} /> : <FilmCard film={film} onUpdate={onUpdate} onDelete={onDelete} />}</li>)}</ul>}
  </section>
}

export default FilmCollection
