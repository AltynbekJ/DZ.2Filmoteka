import { useRef, useState } from 'react'
import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'

const emptyValues = { name: '', email: '', phone: '+7', message: '' }

// Проверяет одно поле и возвращает текст ошибки.
function validateField(name, value) {
  const trimmed = value.trim()
  if (name === 'name') {
    if (!trimmed) return 'Введите имя'
    if (trimmed.length > 100) return 'Имя должно содержать не более 100 символов'
    if (!/^[\p{L} \-–—]+$/u.test(trimmed) || !/\p{L}/u.test(trimmed)) return 'Используйте только буквы, пробел, дефис или тире'
  }
  if (name === 'email') {
    if (!trimmed) return 'Введите E-mail'
    if (trimmed.length > 254) return 'E-mail должен содержать не более 254 символов'
    if (!/^[^\s@]+@[^\s@]+$/.test(trimmed)) return 'Введите корректный E-mail'
  }
  if (name === 'phone' && !/^\+7\s*\(\d{3}\)\s*\d{3}\s*\d{2}\s*\d{2}$/.test(trimmed)) return 'Введите номер телефона полностью'
  if (name === 'message' && value.length > 300) return 'Сообщение должно содержать не более 300 символов'
  return ''
}

// Превращает введённые цифры в номер с постоянным кодом страны.
function formatPhone(value) {
  const rest = value.startsWith('+7') ? value.slice(2) : value
  const digits = (rest.startsWith('+7') ? rest.slice(2) : rest).replace(/\D/g, '').slice(0, 10)
  let formatted = '+7'
  if (digits.length > 0) formatted += ` (${digits.slice(0, 3)}`
  if (digits.length >= 3) formatted += ')'
  if (digits.length > 3) formatted += ` ${digits.slice(3, 6)}`
  if (digits.length > 6) formatted += ` ${digits.slice(6, 8)}`
  if (digits.length > 8) formatted += ` ${digits.slice(8, 10)}`
  return formatted
}

// Показывает управляемую форму обратной связи без отправки данных.
function FeedbackForm() {
  const [values, setValues] = useState(emptyValues)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const fields = useRef({})

  // Обновляет поле и повторно проверяет исправляемую ошибку.
  function updateField(name, value) {
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => previous[name] ? { ...previous, [name]: validateField(name, value) } : previous)
    setStatus('')
  }

  // Применяет маску и сохраняет положение курсора относительно цифр.
  function handlePhoneChange(event) {
    const input = event.currentTarget
    const value = input.value
    const prefixLength = value.startsWith('+7') ? 2 : 0
    const pastedPrefixLength = value.slice(prefixLength).startsWith('+7') ? 2 : 0
    const digitStart = prefixLength + pastedPrefixLength
    const digitsBeforeCursor = value.slice(digitStart, Math.max(digitStart, input.selectionStart)).replace(/\D/g, '').length
    const formatted = formatPhone(value)
    let position = 2
    let counted = 0
    while (position < formatted.length && counted < digitsBeforeCursor) {
      if (/\d/.test(formatted[position])) counted += 1
      position += 1
    }
    updateField('phone', formatted)
    requestAnimationFrame(() => { if (document.activeElement === input) input.setSelectionRange(position, position) })
  }

  // Не удаляет код страны и удаляет цифру перед разделителем маски.
  function handlePhoneKeyDown(event) {
    if (event.key !== 'Backspace' && event.key !== 'Delete') return
    const input = event.currentTarget
    const start = input.selectionStart
    const end = input.selectionEnd
    if (start < 2 && end > 2) {
      event.preventDefault()
      const formatted = formatPhone(input.value.slice(0, 2) + input.value.slice(end))
      updateField('phone', formatted)
      requestAnimationFrame(() => input.setSelectionRange(2, 2))
    } else if (start < 2 || (event.key === 'Backspace' && start === 2 && start === end)) {
      event.preventDefault()
    } else if (event.key === 'Backspace' && start === end && !/\d/.test(input.value[start - 1])) {
      event.preventDefault()
      let position = start - 1
      while (position >= 2 && !/\d/.test(input.value[position])) position -= 1
      if (position >= 2) {
        const formatted = formatPhone(input.value.slice(0, position) + input.value.slice(start))
        updateField('phone', formatted)
        requestAnimationFrame(() => input.setSelectionRange(Math.min(position, formatted.length), Math.min(position, formatted.length)))
      }
    }
  }

  // Проверяет все поля и показывает локальное подтверждение.
  function handleSubmit(e) {
    e.preventDefault()
    const nextErrors = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, validateField(name, value)]))
    setErrors(nextErrors)
    setStatus('')
    const firstError = Object.keys(nextErrors).find((name) => nextErrors[name])
    if (firstError) fields.current[firstError]?.focus()
    else { setValues(emptyValues); setStatus('Спасибо, сообщение получено') }
  }

  const inputs = [
    { name: 'name', label: 'Имя', type: 'text', autoComplete: 'name' },
    { name: 'email', label: 'E-mail', type: 'email', autoComplete: 'email' },
    { name: 'phone', label: 'Телефон', type: 'tel', autoComplete: 'tel' },
    { name: 'message', label: 'Сообщение' },
  ]

  return <section className="mt-8" aria-labelledby="feedback-heading"><Card className="border border-card-outline shadow-level-1"><CardContent><h2 id="feedback-heading" className="text-title font-bold">Обратная связь</h2>
    <form className="mt-4 grid gap-4" onSubmit={handleSubmit} noValidate>{inputs.map(({ name, label, type, autoComplete }) => <div key={name} className="grid gap-2"><Label htmlFor={`feedback-${name}`}>{label}</Label>
      {name === 'message' ? <textarea id={`feedback-${name}`} ref={(element) => { fields.current[name] = element }} className="min-h-11 rounded-medium border border-input p-2" rows={4} value={values[name]} onChange={(event) => updateField(name, event.target.value)} aria-invalid={Boolean(errors[name])} aria-describedby={`feedback-${name}-error`} /> :
        <Input id={`feedback-${name}`} ref={(element) => { fields.current[name] = element }} type={type} autoComplete={autoComplete} inputMode={name === 'phone' ? 'numeric' : undefined} className="min-h-11" value={values[name]} onChange={name === 'phone' ? handlePhoneChange : (event) => updateField(name, event.target.value)} onKeyDown={name === 'phone' ? handlePhoneKeyDown : undefined} aria-invalid={Boolean(errors[name])} aria-describedby={`feedback-${name}-error`} />}
      <p id={`feedback-${name}-error`} className="text-film-error" aria-live="polite">{errors[name]}</p></div>)}
      <Button type="submit" className="min-h-11 justify-self-start bg-film-primary text-on-film-primary hover:bg-film-primary-hover">Отправить</Button>
    </form><p className="mt-2" role="status">{status}</p>
  </CardContent></Card></section>
}

export default FeedbackForm
