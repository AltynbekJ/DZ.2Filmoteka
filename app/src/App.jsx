import { useState } from 'react'
import FilmCard from './components/FilmCard.jsx'
import Header from './components/Header.jsx'
import './App.css'

const films = [
  { id: 1, title: 'Интерстеллар', genre: 'Фантастика', rating: 9 },
  { id: 2, title: 'Начало', genre: 'Фантастика', rating: 8 },
  { id: 3, title: 'Зелёная миля', genre: 'Драма', rating: null },
  { id: 4, title: 'Зелёная миля', genre: 'Драма', rating: null },
]

// Показывает список фильмов.
function App() {
  const [filmsVisible, setFilmsVisible] = useState(true)

  return (
    <main className="min-h-screen bg-page px-4 py-8 font-sans text-on-surface">
      <section className="mx-auto max-w-[46rem]" aria-labelledby="films-heading">
        <Header title="Фильмотека на React" subtitle="" />
        <button type="button" className="min-h-11" onClick={() => setFilmsVisible(!filmsVisible)}>
          {filmsVisible ? 'Скрыть фильмы' : 'Показать фильмы'}
        </button>
        {filmsVisible && <ul className="grid list-none gap-2 p-0">
          {films.map((film) => (
            <li key={film.id}>
              <FilmCard title={film.title} genre={film.genre} rating={film.rating} />
            </li>
          ))}
        </ul>}
      </section>
    </main>
  )
}

export default App
