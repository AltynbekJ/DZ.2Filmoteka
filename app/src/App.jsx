import { useEffect, useState } from 'react'
import FilmCard from './components/FilmCard.jsx'
import FilmForm from './components/FilmForm.jsx'
import Header from './components/Header.jsx'
import './App.css'

const initialFilms = [
  { id: 1, title: 'Интерстеллар', genre: 'Фантастика', rating: 9 },
  { id: 2, title: 'Начало', genre: 'Фантастика', rating: 8 },
  { id: 3, title: 'Зелёная миля', genre: 'Драма', rating: null },
  { id: 4, title: 'Зелёная миля', genre: 'Драма', rating: null },
]

// Показывает список фильмов.
function App() {
  const [filmsVisible, setFilmsVisible] = useState(true)
  const [films, setFilms] = useState(() => {
    try {
      const savedFilms = JSON.parse(localStorage.getItem('react-films'))
      return Array.isArray(savedFilms) ? savedFilms : initialFilms
    } catch {
      return initialFilms
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('react-films', JSON.stringify(films))
    } catch {
      // Список остаётся доступным до закрытия страницы.
    }
  }, [films])

  // Добавляет фильм в список.
  function addFilm(film) {
    setFilms((previousFilms) => [
      ...previousFilms,
      { ...film, id: Math.max(0, ...previousFilms.map((item) => item.id)) + 1 },
    ])
  }

  // Удаляет фильм из списка по его идентификатору.
  function deleteFilm(id) {
    setFilms((previousFilms) => previousFilms.filter((film) => film.id !== id))
  }

  return (
    <main className="min-h-screen bg-page px-4 py-8 font-sans text-on-surface">
      <section className="mx-auto max-w-[46rem]" aria-labelledby="films-heading">
        <Header title="Фильмотека на React" subtitle="" />
        <FilmForm onAdd={addFilm} />
        <p className="my-4">Всего фильмов: {films.length}</p>
        <button type="button" className="min-h-11" onClick={() => setFilmsVisible(!filmsVisible)}>
          {filmsVisible ? 'Скрыть фильмы' : 'Показать фильмы'}
        </button>
        {filmsVisible && <ul className="grid list-none gap-2 p-0">
          {films.map((film) => (
            <li key={film.id}>
              <FilmCard title={film.title} genre={film.genre} rating={film.rating} onDelete={() => deleteFilm(film.id)} />
            </li>
          ))}
        </ul>}
      </section>
    </main>
  )
}

export default App
