import { Button } from './ui/button.jsx'

// Позволяет выбрать оценку от одной до десяти звёзд.
function RatingInput({ value, onChange }) {
  return <fieldset className="grid gap-2"><legend className="font-medium">Оценка</legend><div className="flex flex-wrap" role="group" aria-label="Оценка фильма">
    {Array.from({ length: 10 }, (_, index) => index + 1).map((number) => <Button key={number} type="button" variant="ghost" className="min-h-11 min-w-11 p-1 text-xl text-star" aria-label={`${number} из 10`} aria-pressed={value === number} onClick={() => onChange(number)}>{number <= value ? '★' : '☆'}</Button>)}
  </div><p>{value ? `${value} из 10` : 'Не оценено'}</p>{value && <Button type="button" variant="outline" className="min-h-11 justify-self-start" onClick={() => onChange(null)}>Убрать оценку</Button>}</fieldset>
}

export default RatingInput
