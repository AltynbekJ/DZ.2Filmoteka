// Показывает заголовок страницы и необязательный подзаголовок.
function Header({ title, subtitle }) {
  return (
    <>
      <h1 id="films-heading" className="mb-6 text-headline font-bold">{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </>
  )
}

export default Header
