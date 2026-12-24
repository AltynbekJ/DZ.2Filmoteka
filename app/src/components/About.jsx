import { Card, CardContent } from './ui/card.jsx'
import screenshot from '../assets/screenshot.png'

// Показывает описание фильмотеки и ссылку на проект.
function About() {
  return <section className="mt-8" aria-labelledby="about-heading">
    <Card className="border border-card-outline shadow-level-1"><CardContent className="grid gap-4">
      <h2 id="about-heading" className="text-title font-bold">О проекте</h2>
      <p className="max-w-[60ch]">Фильмотека помогает вести личный список просмотренных фильмов и планировать, что посмотреть дальше.</p>
      <ul className="list-disc pl-6">
        <li>Сохранять просмотренные фильмы и ставить оценки.</li>
        <li>Добавлять фильмы в список для просмотра.</li>
        <li>Искать и сортировать фильмы.</li>
      </ul>
      <a className="inline-flex min-h-11 items-center text-rating-text underline" href="https://github.com/AltynbekJ/DZ.2Filmoteka" target="_blank" rel="noopener noreferrer">Репозиторий проекта</a>
      <figure><img src={screenshot} className="h-auto max-w-full rounded-large" alt="Тарелка с мясом, лапшой, луком и зеленью" /><figcaption className="mt-2">Мясо с лапшой и зеленью</figcaption></figure>
    </CardContent></Card>
  </section>
}

export default About
