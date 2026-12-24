// Показывает шапку фильмотеки.
function Header({ isWatchlist, onSwitch }) {
  return <header className="bg-header text-on-header"><div className="mx-auto flex min-h-16 max-w-[46rem] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:flex-nowrap md:gap-4 lg:max-w-[64rem]"><p className="min-w-0 border-l-4 border-film-primary pl-2 text-title font-extrabold [overflow-wrap:anywhere]">Фильмотека</p><button type="button" onClick={onSwitch} className="min-h-11 max-w-full rounded-medium border border-card-outline px-4 font-bold [overflow-wrap:anywhere]">{isWatchlist ? 'Просмотренные' : 'Хочу посмотреть'}</button></div></header>
}

export default Header
