import { useState } from 'react'
import { Badge } from './ui/badge.jsx'
import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog.jsx'
import { Label } from './ui/label.jsx'
import RatingInput from './RatingInput.jsx'

// Показывает фильм из планов и окно переноса в просмотренные.
function WatchlistCard({ film, fromCatalog, onWatch, onRemove }) {
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState(null)
  const [comment, setComment] = useState('')

  return <Card className="border border-card-outline shadow-level-1 [overflow-wrap:anywhere]"><CardContent><article><h3 className="text-title font-bold">{film.title}</h3><div className="mt-2 flex flex-wrap items-center gap-2"><Badge className="bg-surface-container px-2 py-2 text-on-surface">{film.genre}</Badge>{fromCatalog && <span>Кинопоиск: {film.rating.toLocaleString('ru-RU', { minimumFractionDigits: 1 })}</span>}</div>
    <div className="mt-2 flex flex-wrap gap-2"><Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="min-h-11 bg-film-primary text-on-film-primary">Просмотрел</Button></DialogTrigger><DialogContent showCloseButton={false} className="max-h-[90vh] overflow-y-auto"><DialogTitle>Просмотрел</DialogTitle><DialogDescription>{film.title}</DialogDescription><RatingInput value={rating} onChange={setRating} /><div className="grid gap-2"><Label htmlFor={`watch-comment-${film.id}`}>Комментарий</Label><textarea id={`watch-comment-${film.id}`} className="min-h-11 rounded-medium border border-input p-2" value={comment} onChange={(e) => setComment(e.target.value)} /></div><div className="flex gap-2"><Button className="min-h-11" onClick={() => { if (onWatch(film, fromCatalog, rating, comment.trim())) setOpen(false) }}>Сохранить</Button><DialogClose asChild><Button variant="outline" className="min-h-11">Отмена</Button></DialogClose></div></DialogContent></Dialog>
    {!fromCatalog && <Dialog><DialogTrigger asChild><Button variant="outline" className="min-h-11">Удалить</Button></DialogTrigger><DialogContent showCloseButton={false}><DialogTitle>Удалить фильм?</DialogTitle><DialogDescription>Фильм «{film.title}» будет удалён из планов.</DialogDescription><div className="flex gap-2"><Button className="min-h-11" onClick={() => onRemove(film.id)}>Удалить</Button><DialogClose asChild><Button variant="outline" className="min-h-11">Отмена</Button></DialogClose></div></DialogContent></Dialog>}</div>
  </article></CardContent></Card>
}

export default WatchlistCard
