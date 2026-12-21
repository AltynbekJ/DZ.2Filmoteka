import { useState } from 'react'
import FilmCard from './components/FilmCard.jsx'
import FilmForm from './components/FilmForm.jsx'
import Header from './components/Header.jsx'
import WatchlistCard from './components/WatchlistCard.jsx'
import { kinopoiskTop100 } from './watchlist-data.js'

const storageKey = 'filmoteka.films'

// Читает библиотеку в формате старой страницы.
function readLibrary() {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
  const library = Array.isArray(saved) ? { films: saved, watchedCatalogIds: [] } : saved
  if (!library || !Array.isArray(library.films)) throw new Error('Некорректные данные')
  return { ...library, films: library.films.map((film, index) => ({ ...film, id: film.id ?? `legacy-${index}` })), customGenres: library.customGenres ?? [], watchlistFilms: library.watchlistFilms ?? [], watchedCatalogIds: library.watchedCatalogIds ?? [] }
}

// Показывает просмотренные фильмы и сохраняет изменения в браузере.
function App() {
  const [initial] = useState(() => {
    try { return { library: readLibrary(), error: '' } }
    catch { return { library: null, error: 'Не удалось прочитать сохранённые фильмы.' } }
  })
  const [library, setLibrary] = useState(initial.library)
  const [error, setError] = useState(initial.error)
  const [isWatchlist, setIsWatchlist] = useState(false)

  // Сохраняет обновлённый список и остальные данные библиотеки.
  function saveLibrary(changes) {
    try {
      const updated = { ...readLibrary(), ...changes }
      localStorage.setItem(storageKey, JSON.stringify(updated))
      setLibrary(updated)
      setError('')
      return true
    } catch { setError('Не удалось сохранить изменения в браузере.'); return false }
  }

  // Сохраняет список просмотренных фильмов.
  function saveFilms(films) { return saveLibrary({ films }) }

  // Добавляет просмотренный фильм в начало списка.
  function addFilm(film) {
    return saveFilms([{ ...film, id: crypto.randomUUID(), dateAdded: new Date().toLocaleDateString('en-CA') }, ...library.films])
  }

  // Обновляет оценку или комментарий фильма.
  function updateFilm(id, changes) {
    return saveFilms(library.films.map((film) => film.id === id ? { ...film, ...changes } : film))
  }

  // Удаляет выбранный фильм.
  function deleteFilm(id) {
    return saveFilms(library.films.filter((film) => film.id !== id))
  }

  // Добавляет собственный жанр.
  function addGenre(genre) { return saveLibrary({ customGenres: [...library.customGenres, genre] }) }

  // Добавляет фильм в планы.
  function addWatchlistFilm(film) {
    const duplicate = library.watchlistFilms.some((item) => item.title.trim().toLocaleLowerCase('ru') === film.title.toLocaleLowerCase('ru') && item.genre.toLocaleLowerCase('ru') === film.genre.toLocaleLowerCase('ru'))
    if (duplicate) { setError('Такой фильм уже есть в планах.'); return false }
    return saveLibrary({ watchlistFilms: [{ ...film, id: crypto.randomUUID() }, ...library.watchlistFilms] })
  }

  // Удаляет собственный фильм из планов.
  function removeWatchlistFilm(id) { return saveLibrary({ watchlistFilms: library.watchlistFilms.filter((film) => film.id !== id) }) }

  // Переносит фильм из планов в просмотренные.
  function watchFilm(film, fromCatalog, rating, comment) {
    const watched = { id: fromCatalog ? `kinopoisk-${film.id}` : film.id, title: film.title, category: film.genre, rating, comment, dateAdded: new Date().toLocaleDateString('en-CA') }
    return saveLibrary({ films: [watched, ...library.films], watchlistFilms: fromCatalog ? library.watchlistFilms : library.watchlistFilms.filter((item) => item.id !== film.id), watchedCatalogIds: fromCatalog ? [...library.watchedCatalogIds, film.id] : library.watchedCatalogIds })
  }

  return <div className="min-h-screen bg-page font-sans text-on-surface"><Header isWatchlist={isWatchlist} onSwitch={() => { setIsWatchlist(!isWatchlist); setError('') }} />
    <main className="mx-auto max-w-[46rem] px-4 py-8"><h1 className="mb-6 text-center text-headline font-bold">{isWatchlist ? 'Хочу посмотреть' : 'Просмотренные'}</h1>
      {error && <p role="alert" className="mb-4 text-film-error">{error}</p>}
      {library && <><FilmForm key={isWatchlist ? 'watchlist' : 'watched'} onAdd={isWatchlist ? addWatchlistFilm : addFilm} onAddGenre={addGenre} isWatchlist={isWatchlist} customGenres={library.customGenres} saveError={error} />
        {isWatchlist ? <section className="mt-8" aria-labelledby="watchlist-heading"><h2 id="watchlist-heading" className="text-center text-title font-bold">Фильмы в планах</h2><ul className="mt-4 grid list-none gap-2 p-0">{library.watchlistFilms.map((film) => <li key={`own-${film.id}`}><WatchlistCard film={film} fromCatalog={false} onWatch={watchFilm} onRemove={removeWatchlistFilm} /></li>)}{kinopoiskTop100.filter((film) => !library.watchedCatalogIds.includes(film.id)).map((film) => <li key={`catalog-${film.id}`}><WatchlistCard film={film} fromCatalog onWatch={watchFilm} onRemove={removeWatchlistFilm} /></li>)}</ul></section> :
        <section className="mt-8" aria-labelledby="films-heading"><h2 id="films-heading" className="text-center text-title font-bold">Мои фильмы</h2>
          {library.films.length === 0 ? <p className="mt-4 text-center">Фильмов пока нет.</p> : <ul className="mt-4 grid list-none gap-2 p-0">{library.films.map((film) => <li key={film.id}><FilmCard film={film} onUpdate={updateFilm} onDelete={deleteFilm} /></li>)}</ul>}
        </section>}</>}
    </main></div>
}

export default App
