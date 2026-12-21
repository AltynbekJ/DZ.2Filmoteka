// Показывает шапку фильмотеки.
function Header({ isWatchlist, onSwitch }) {
  return <header className="bg-header text-on-header"><div className="mx-auto flex min-h-16 max-w-[46rem] flex-wrap items-center justify-between gap-2 px-4 py-2"><p className="border-l-4 border-film-primary pl-2 text-title font-extrabold">Фильмотека</p><button type="button" onClick={onSwitch} className="min-h-11 rounded-medium border border-card-outline px-4 font-bold">{isWatchlist ? 'Просмотренные' : 'Хочу посмотреть'}</button></div></header>
}

export default Header
