import { useState } from 'react'
import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { Badge } from './ui/badge.jsx'
import { Label } from './ui/label.jsx'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog.jsx'
import RatingInput from './RatingInput.jsx'

// Показывает фильм и действия с ним.
function FilmCard({ film, onUpdate, onDelete }) {
  const [editing, setEditing] = useState('')
  const [rating, setRating] = useState(film.rating ?? null)
  const [comment, setComment] = useState(film.comment ?? '')

  // Открывает окно с актуальной оценкой или комментарием.
  function openEditor(kind) {
    setRating(film.rating ?? null); setComment(film.comment ?? ''); setEditing(kind)
  }

  return <Card className="border border-card-outline shadow-level-1 [overflow-wrap:anywhere]"><CardContent><article><h3 className="text-title font-bold">{film.title}</h3>
    <div className="mt-2 flex flex-wrap items-center gap-2"><Badge className="bg-surface-container px-2 py-2 text-on-surface">{film.category ?? film.genre}</Badge>
      <Button variant="outline" className="min-h-11" onClick={() => openEditor('rating')}>{film.rating === null || film.rating === undefined ? 'Не оценено' : <><span className="text-star">★</span> {film.rating} / 10</>}</Button>
      <Button variant="outline" className="min-h-11" onClick={() => openEditor('comment')}>{film.comment ? 'Комментарий' : 'Добавить комментарий'}</Button>
    </div>
    <Dialog><DialogTrigger asChild><Button variant="outline" className="mt-2 min-h-11">Удалить</Button></DialogTrigger><DialogContent showCloseButton={false}><DialogTitle>Удалить фильм?</DialogTitle><DialogDescription>Фильм «{film.title}» будет удалён из просмотренных.</DialogDescription><div className="flex gap-2"><Button className="min-h-11" onClick={() => onDelete(film.id)}>Удалить</Button><DialogClose asChild><Button variant="outline" className="min-h-11">Отмена</Button></DialogClose></div></DialogContent></Dialog>
    <Dialog open={Boolean(editing)} onOpenChange={(open) => { if (!open) setEditing('') }}><DialogContent showCloseButton={false}><DialogTitle>{editing === 'rating' ? 'Оценка фильма' : 'Комментарий'}</DialogTitle><DialogDescription>{film.title}</DialogDescription>
      {editing === 'rating' ? <RatingInput value={rating} onChange={setRating} /> : <div className="grid gap-2"><Label htmlFor={`comment-${film.id}`}>Комментарий</Label><textarea id={`comment-${film.id}`} className="min-h-11 rounded-medium border border-input p-2" value={comment} onChange={(e) => setComment(e.target.value)} /></div>}
      <div className="flex gap-2"><Button className="min-h-11" onClick={() => { if (onUpdate(film.id, editing === 'rating' ? { rating } : { comment: comment.trim() })) setEditing('') }}>Сохранить</Button><Button variant="outline" className="min-h-11" onClick={() => setEditing('')}>Отмена</Button></div>
    </DialogContent></Dialog>
  </article></CardContent></Card>
}

export default FilmCard
