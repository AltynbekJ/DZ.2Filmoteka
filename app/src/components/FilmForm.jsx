import { useRef, useState } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog.jsx'
import RatingInput from './RatingInput.jsx'

const genres = ['Аниме', 'Биография', 'Боевик', 'Вестерн', 'Военный', 'Детектив', 'Драма', 'История', 'Комедия', 'Криминал', 'Мелодрама', 'Мультфильм', 'Приключения', 'Триллер', 'Ужасы', 'Фантастика', 'Фэнтези']

// Показывает управляемую форму добавления фильма в окне.
function FilmForm({ onAdd, customGenres }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [rating, setRating] = useState(null)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const titleRef = useRef(null)
  const categoryRef = useRef(null)

  // Проверяет форму и добавляет фильм.
  function handleSubmit(e) {
    e.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) { setError('Введите название фильма.'); titleRef.current.focus(); return }
    if (!category) { setError('Выберите жанр.'); categoryRef.current.focus(); return }
    if (onAdd({ title: cleanTitle.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase('ru')), category, rating, comment: comment.trim() })) {
      setTitle(''); setCategory(''); setRating(null); setComment(''); setError(''); setOpen(false)
    }
  }

  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="min-h-11 bg-film-primary px-4 font-bold text-on-film-primary hover:bg-film-primary-hover">Добавить фильм</Button></DialogTrigger>
    <DialogContent showCloseButton={false} className="max-h-[90vh] overflow-y-auto"><DialogTitle>Добавить фильм</DialogTitle><DialogDescription>Укажите название и жанр фильма.</DialogDescription>
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <div className="grid gap-2"><Label htmlFor="film-title">Название</Label><Input ref={titleRef} id="film-title" className="min-h-11" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="grid gap-2"><Label htmlFor="film-genre">Жанр</Label><select ref={categoryRef} id="film-genre" className="min-h-11 rounded-medium border border-input bg-background px-4" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Выберите жанр</option>{[...genres, ...customGenres.map((genre) => genre.name)].map((genre) => <option key={genre} value={genre}>{genre}</option>)}</select></div>
        <RatingInput value={rating} onChange={setRating} />
        <div className="grid gap-2"><Label htmlFor="film-comment">Комментарий</Label><textarea id="film-comment" className="min-h-11 rounded-medium border border-input p-2" value={comment} onChange={(e) => setComment(e.target.value)} /></div>
        {error && <p role="alert" className="text-film-error">{error}</p>}
        <div className="flex flex-wrap gap-2"><Button type="submit" className="min-h-11 bg-film-primary text-on-film-primary">Добавить</Button><Button type="button" variant="outline" className="min-h-11" onClick={() => setOpen(false)}>Отмена</Button></div>
      </form>
    </DialogContent>
  </Dialog>
}

export default FilmForm
