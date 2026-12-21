import { useRef, useState } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog.jsx'
import RatingInput from './RatingInput.jsx'

const genres = ['Аниме', 'Биография', 'Боевик', 'Вестерн', 'Военный', 'Детектив', 'Драма', 'История', 'Комедия', 'Криминал', 'Мелодрама', 'Мультфильм', 'Приключения', 'Триллер', 'Ужасы', 'Фантастика', 'Фэнтези']

// Показывает управляемую форму добавления фильма в окне.
function FilmForm({ onAdd, customGenres, onAddGenre, isWatchlist, saveError }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [rating, setRating] = useState(null)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [genreName, setGenreName] = useState('')
  const [genreEmoji, setGenreEmoji] = useState('🎬')
  const [showGenre, setShowGenre] = useState(false)
  const [genreError, setGenreError] = useState('')
  const titleRef = useRef(null)
  const categoryRef = useRef(null)

  // Проверяет форму и добавляет фильм.
  function handleSubmit(e) {
    e.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) { setError('Введите название фильма.'); titleRef.current.focus(); return }
    if (!category) { setError('Выберите жанр.'); categoryRef.current.focus(); return }
    const filmTitle = cleanTitle.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase('ru'))
    const film = isWatchlist ? { title: filmTitle, genre: category } : { title: filmTitle, category, rating, comment: comment.trim() }
    if (onAdd(film)) {
      setTitle(''); setCategory(''); setRating(null); setComment(''); setError(''); setOpen(false)
    }
  }

  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="min-h-11 bg-film-primary px-4 font-bold text-on-film-primary hover:bg-film-primary-hover">Добавить фильм</Button></DialogTrigger>
    <DialogContent showCloseButton={false} className="max-h-[90vh] overflow-y-auto"><DialogTitle>Добавить фильм</DialogTitle><DialogDescription>Укажите название и жанр фильма.</DialogDescription>
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <div className="grid gap-2"><Label htmlFor="film-title">Название</Label><Input ref={titleRef} id="film-title" className="min-h-11" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="grid gap-2"><Label htmlFor="film-genre">Жанр</Label><select ref={categoryRef} id="film-genre" className="min-h-11 rounded-medium border border-input bg-background px-4" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Выберите жанр</option>{genres.map((genre) => <option key={genre} value={genre}>{genre}</option>)}{customGenres.map((genre) => <option key={genre.name} value={genre.name}>{genre.emoji} {genre.name}</option>)}</select></div>
        <Button type="button" variant="outline" className="min-h-11 justify-self-start" onClick={() => setShowGenre(!showGenre)}>{showGenre ? 'Закрыть жанр' : 'Добавить жанр'}</Button>
        {showGenre && <div className="grid gap-2"><Label htmlFor="new-genre">Новый жанр</Label><Input id="new-genre" className="min-h-11" value={genreName} onChange={(e) => setGenreName(e.target.value)} /><Label htmlFor="genre-emoji">Смайлик</Label><Input id="genre-emoji" className="min-h-11" value={genreEmoji} onChange={(e) => setGenreEmoji(e.target.value)} />{genreError && <p role="alert" className="text-film-error">{genreError}</p>}<Button type="button" variant="outline" className="min-h-11 justify-self-start" onClick={() => { const name = genreName.trim(); if (!name) { setGenreError('Введите название жанра.'); return } if ([...genres, ...customGenres.map((genre) => genre.name)].some((genre) => genre.toLocaleLowerCase('ru') === name.toLocaleLowerCase('ru'))) { setGenreError('Такой жанр уже есть.'); return } const normalized = name[0].toLocaleUpperCase('ru') + name.slice(1); if (onAddGenre({ name: normalized, emoji: genreEmoji.trim() || '🎬' })) { setCategory(normalized); setGenreName(''); setGenreEmoji('🎬'); setGenreError(''); setShowGenre(false) } }}>Сохранить жанр</Button></div>}
        {!isWatchlist && <><RatingInput value={rating} onChange={setRating} /><div className="grid gap-2"><Label htmlFor="film-comment">Комментарий</Label><textarea id="film-comment" className="min-h-11 rounded-medium border border-input p-2" value={comment} onChange={(e) => setComment(e.target.value)} /></div></>}
        {error && <p role="alert" className="text-film-error">{error}</p>}
        {saveError && <p role="alert" className="text-film-error">{saveError}</p>}
        <div className="flex flex-wrap gap-2"><Button type="submit" className="min-h-11 bg-film-primary text-on-film-primary">Добавить</Button><Button type="button" variant="outline" className="min-h-11" onClick={() => setOpen(false)}>Отмена</Button></div>
      </form>
    </DialogContent>
  </Dialog>
}

export default FilmForm
