import { useState } from 'react'
import FilmForm from './components/FilmForm.jsx'
import Header from './components/Header.jsx'
import FilmCollection from './components/FilmCollection.jsx'
import FeedbackForm from './components/FeedbackForm.jsx'
import About from './components/About.jsx'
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
  const [isWatchlist, setIsWatchlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('filmoteka.viewPreferences') ?? '{}')?.showWatchlist === true } catch { return false }
  })

  // Переключает раздел и сохраняет выбор в браузере.
  function switchView() {
    const next = !isWatchlist
    setIsWatchlist(next); setError('')
    try { const preferences = JSON.parse(localStorage.getItem('filmoteka.viewPreferences') ?? '{}') ?? {}; localStorage.setItem('filmoteka.viewPreferences', JSON.stringify({ ...preferences, showWatchlist: next })) } catch { /* Выбор действует до перезагрузки. */ }
  }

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

  return <div className="min-h-screen bg-page font-sans text-on-surface"><Header isWatchlist={isWatchlist} onSwitch={switchView} />
    <main className="mx-auto max-w-[46rem] px-4 py-8 lg:max-w-[64rem]"><h1 className="mb-6 text-center text-headline font-bold [overflow-wrap:anywhere]">{isWatchlist ? 'Хочу посмотреть' : 'Просмотренные'}</h1>
      {error && <p role="alert" className="mb-4 text-film-error">{error}</p>}
      {library && <><FilmForm key={isWatchlist ? 'watchlist' : 'watched'} onAdd={isWatchlist ? addWatchlistFilm : addFilm} onAddGenre={addGenre} isWatchlist={isWatchlist} customGenres={library.customGenres} saveError={error} />
        <div hidden={isWatchlist}><FilmCollection library={library} catalog={kinopoiskTop100} isWatchlist={false} onUpdate={updateFilm} onDelete={deleteFilm} onWatch={watchFilm} onRemove={removeWatchlistFilm} /></div>
        <div hidden={!isWatchlist}><FilmCollection library={library} catalog={kinopoiskTop100} isWatchlist onUpdate={updateFilm} onDelete={deleteFilm} onWatch={watchFilm} onRemove={removeWatchlistFilm} /></div></>}
      <FeedbackForm />
      <About />
    </main></div>
}

export default App
