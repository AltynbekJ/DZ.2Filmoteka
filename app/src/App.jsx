import { useState } from 'react'
import FilmCard from './components/FilmCard.jsx'
import FilmForm from './components/FilmForm.jsx'
import Header from './components/Header.jsx'

const storageKey = 'filmoteka.films'

// Читает библиотеку в формате старой страницы.
function readLibrary() {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
  const library = Array.isArray(saved) ? { films: saved, watchedCatalogIds: [] } : saved
  if (!library || !Array.isArray(library.films)) throw new Error('Некорректные данные')
  return { ...library, films: library.films.map((film, index) => ({ ...film, id: film.id ?? `legacy-${index}` })), customGenres: library.customGenres ?? [], watchlistFilms: library.watchlistFilms ?? [] }
}

// Показывает просмотренные фильмы и сохраняет изменения в браузере.
function App() {
  const [initial] = useState(() => {
    try { return { library: readLibrary(), error: '' } }
    catch { return { library: null, error: 'Не удалось прочитать сохранённые фильмы.' } }
  })
  const [library, setLibrary] = useState(initial.library)
  const [error, setError] = useState(initial.error)

  // Сохраняет обновлённый список и остальные данные библиотеки.
  function saveFilms(films) {
    try {
      const updated = { ...readLibrary(), films }
      localStorage.setItem(storageKey, JSON.stringify(updated))
      setLibrary(updated)
      setError('')
      return true
    } catch { setError('Не удалось сохранить изменения в браузере.'); return false }
  }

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

  return <div className="min-h-screen bg-page font-sans text-on-surface"><Header />
    <main className="mx-auto max-w-[46rem] px-4 py-8"><h1 className="mb-6 text-center text-headline font-bold">Просмотренные</h1>
      {error && <p role="alert" className="mb-4 text-film-error">{error}</p>}
      {library && <><FilmForm onAdd={addFilm} customGenres={library.customGenres} />
        <section className="mt-8" aria-labelledby="films-heading"><h2 id="films-heading" className="text-center text-title font-bold">Мои фильмы</h2>
          {library.films.length === 0 ? <p className="mt-4 text-center">Фильмов пока нет.</p> : <ul className="mt-4 grid list-none gap-2 p-0">{library.films.map((film) => <li key={film.id}><FilmCard film={film} onUpdate={updateFilm} onDelete={deleteFilm} /></li>)}</ul>}
        </section></>}
    </main></div>
}

export default App
