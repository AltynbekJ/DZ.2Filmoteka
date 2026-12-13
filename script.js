"use strict";

const feedbackForm = document.getElementById("feedback-form");
const feedbackStatus = document.getElementById("feedback-status");
const feedbackName = document.getElementById("feedback-name");
const feedbackEmail = document.getElementById("feedback-email");
const feedbackPhone = document.getElementById("feedback-phone");
const feedbackMessage = document.getElementById("feedback-message");
const feedbackNameError = document.getElementById("feedback-name-error");
const feedbackEmailError = document.getElementById("feedback-email-error");
const feedbackPhoneError = document.getElementById("feedback-phone-error");
const feedbackMessageError = document.getElementById("feedback-message-error");

// Проверяет имя в форме обратной связи.
function validateFeedbackName() {
  const value = feedbackName.value.trim();
  if (value === "") {
    feedbackNameError.textContent = "Введите имя";
  } else if (value.length > 100) {
    feedbackNameError.textContent = "Имя должно содержать не более 100 символов";
  } else if (!/^[\p{L} \-–—]+$/u.test(value) || !/\p{L}/u.test(value)) {
    feedbackNameError.textContent = "Используйте только буквы, пробел, дефис или тире";
  } else {
    feedbackNameError.textContent = "";
  }
  return feedbackNameError.textContent === "";
}

// Проверяет адрес электронной почты.
function validateFeedbackEmail() {
  const value = feedbackEmail.value.trim();
  if (value === "") {
    feedbackEmailError.textContent = "Введите E-mail";
  } else if (value.length > 254) {
    feedbackEmailError.textContent = "E-mail должен содержать не более 254 символов";
  } else if (!/^[^\s@]+@[^\s@]+$/.test(value)) {
    feedbackEmailError.textContent = "Введите корректный E-mail";
  } else {
    feedbackEmailError.textContent = "";
  }
  return feedbackEmailError.textContent === "";
}

// Проверяет номер телефона.
function validateFeedbackPhone() {
  const value = feedbackPhone.value.trim();
  if (!/^\+7\s*\(\d{3}\)\s*\d{3}\s*\d{2}\s*\d{2}$/.test(value)) {
    feedbackPhoneError.textContent = "Введите номер телефона полностью";
  } else {
    feedbackPhoneError.textContent = "";
  }
  return feedbackPhoneError.textContent === "";
}

// Проверяет длину сообщения.
function validateFeedbackMessage() {
  if (feedbackMessage.value.length > 300) {
    feedbackMessageError.textContent = "Сообщение должно содержать не более 300 символов";
  } else {
    feedbackMessageError.textContent = "";
  }
  return feedbackMessageError.textContent === "";
}

// Повторно проверяет исправляемое поле, если под ним есть ошибка.
function recheckFeedbackField(error, validate) {
  if (error.textContent !== "") {
    validate();
  }
}

// Форматирует введённые цифры телефона и сохраняет положение курсора.
function formatFeedbackPhone() {
  const value = feedbackPhone.value;
  const cursor = feedbackPhone.selectionStart;
  const hasPrefix = value.startsWith("+7");
  const prefixLength = hasPrefix ? 2 : 0;
  const remainder = value.slice(prefixLength);
  const pastedPrefixLength = remainder.startsWith("+7") ? 2 : 0;
  const digits = remainder.slice(pastedPrefixLength).replace(/\D/g, "").slice(0, 10);
  const digitsBeforeCursor = value.slice(prefixLength + pastedPrefixLength, Math.max(prefixLength + pastedPrefixLength, cursor)).replace(/\D/g, "").length;
  let formatted = "+7";
  if (digits.length > 0) formatted += " (" + digits.slice(0, 3);
  if (digits.length >= 3) formatted += ")";
  if (digits.length > 3) formatted += " " + digits.slice(3, 6);
  if (digits.length > 6) formatted += " " + digits.slice(6, 8);
  if (digits.length > 8) formatted += " " + digits.slice(8, 10);
  feedbackPhone.value = formatted;
  let position = 2;
  let counted = 0;
  while (position < formatted.length && counted < digitsBeforeCursor) {
    if (/\d/.test(formatted[position])) counted += 1;
    position += 1;
  }
  feedbackPhone.setSelectionRange(position, position);
}

feedbackName.addEventListener("input", () => recheckFeedbackField(feedbackNameError, validateFeedbackName));
feedbackEmail.addEventListener("input", () => recheckFeedbackField(feedbackEmailError, validateFeedbackEmail));
// Сохраняет код страны и удаляет цифры рядом с разделителями маски.
feedbackPhone.addEventListener("beforeinput", (event) => {
  const start = feedbackPhone.selectionStart;
  const end = feedbackPhone.selectionEnd;
  if (event.inputType.startsWith("delete")) {
    if (start < 2 && end > 2) {
      event.preventDefault();
      feedbackPhone.setRangeText("", 2, end, "start");
      feedbackPhone.dispatchEvent(new Event("input", { bubbles: true }));
    } else if (start < 2 || (event.inputType === "deleteContentBackward" && start === 2)) {
      event.preventDefault();
    } else if (start === end && event.inputType === "deleteContentBackward" && !/\d/.test(feedbackPhone.value[start - 1])) {
      event.preventDefault();
      let position = start - 1;
      while (position >= 2 && !/\d/.test(feedbackPhone.value[position])) position -= 1;
      if (position >= 2) {
        feedbackPhone.setRangeText("", position, start, "start");
        feedbackPhone.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
  } else if (start < 2) {
    feedbackPhone.setSelectionRange(2, Math.max(2, end));
  }
});
// Применяет маску телефона и обновляет существующую ошибку.
feedbackPhone.addEventListener("input", () => {
  formatFeedbackPhone();
  recheckFeedbackField(feedbackPhoneError, validateFeedbackPhone);
});
feedbackMessage.addEventListener("input", () => recheckFeedbackField(feedbackMessageError, validateFeedbackMessage));
// Скрывает прежнее подтверждение при новом вводе.
feedbackForm.addEventListener("input", () => {
  feedbackStatus.textContent = "";
});

// Проверяет поля и подтверждает приём корректной формы.
feedbackForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const nameValid = validateFeedbackName();
  const emailValid = validateFeedbackEmail();
  const phoneValid = validateFeedbackPhone();
  const messageValid = validateFeedbackMessage();
  feedbackStatus.textContent = "";
  if (!nameValid) {
    feedbackName.focus();
  } else if (!emailValid) {
    feedbackEmail.focus();
  } else if (!phoneValid) {
    feedbackPhone.focus();
  } else if (!messageValid) {
    feedbackMessage.focus();
  } else {
    feedbackForm.reset();
    feedbackStatus.textContent = "Спасибо, сообщение получено";
  }
});

const storageKey = "filmoteka.films";
const viewPreferencesKey = "filmoteka.viewPreferences";
const viewSwitch = document.querySelector("#view-switch");
const viewHeading = document.querySelector("#view-heading");
const watchedView = document.querySelector("#watched-view");
const watchlistView = document.querySelector("#watchlist-view");
const watchlist = document.querySelector("#watchlist");
const watchlistSearch = document.querySelector("#watchlist-search");
const watchlistSearchToggle = document.querySelector("#watchlist-search-toggle");
const watchlistGenreFilter = document.querySelector("#watchlist-genre-filter");
const watchlistRatingFilter = document.querySelector("#watchlist-rating-filter");
const watchlistSourceFilter = document.querySelector("#watchlist-source-filter");
const watchlistFilters = [watchlistGenreFilter, watchlistRatingFilter, watchlistSourceFilter];
const watchlistSort = document.querySelector("#watchlist-sort");
const watchlistForm = document.querySelector("#watchlist-form");
const watchlistTitleInput = document.querySelector("#watchlist-title");
const watchlistError = document.querySelector("#watchlist-error");
const emptyWatchlist = document.querySelector("#empty-watchlist");
const watchlistFilmTemplate = document.querySelector("#watchlist-film-template");
const pickWatchlistFilm = document.querySelector("#pick-watchlist-film");
const watchlistRecommendation = document.querySelector("#watchlist-recommendation");
const recommendationTitle = document.querySelector("#recommendation-title");
const recommendationGenre = watchlistRecommendation.querySelector(".film-category");
const recommendationRating = watchlistRecommendation.querySelector(".film-rating");
const recommendationStatus = document.querySelector("#recommendation-status");
const nextWatchlistFilm = document.querySelector("#next-watchlist-film");
const watchRecommendedFilm = document.querySelector("#watch-recommended-film");
const watchDialog = document.querySelector("#watch-dialog");
const watchForm = document.querySelector("#watch-form");
const watchFilmTitle = document.querySelector("#watch-film-title");
const watchError = document.querySelector("#watch-error");
const ratingDialog = document.querySelector("#rating-dialog");
const ratingForm = document.querySelector("#rating-form");
const ratingFilmTitle = document.querySelector("#rating-film-title");
const ratingError = document.querySelector("#rating-error");
const commentDialog = document.querySelector("#comment-dialog");
const commentForm = document.querySelector("#comment-form");
const commentText = document.querySelector("#comment-text");
const commentError = document.querySelector("#comment-error");
const deleteFilmDialog = document.querySelector("#delete-film-dialog");
const deleteFilmForm = document.querySelector("#delete-film-form");
const deleteFilmName = document.querySelector("#delete-film-name");
const deleteFilmError = document.querySelector("#delete-film-error");
const form = document.querySelector("#film-form");
const titleInput = document.querySelector("#title");
const genreSelects = document.querySelectorAll("[data-genre-field]");
const genreDialog = document.querySelector("#genre-dialog");
const genreForm = document.querySelector("#genre-form");
const genreNameInput = document.querySelector("#genre-name");
const genreError = document.querySelector("#genre-error");
const formError = document.querySelector("#form-error");
const formStatus = document.querySelector("#form-status");
const filmList = document.querySelector("#film-list");
const watchedSearch = document.querySelector("#watched-search");
const watchedSearchToggle = document.querySelector("#watched-search-toggle");
const watchedSearchPanel = document.querySelector("#watched-search-panel");
const watchedGenreFilter = document.querySelector("#watched-genre-filter");
const watchedRatingFilter = document.querySelector("#watched-rating-filter");
const watchedFilters = [watchedGenreFilter, watchedRatingFilter];
const watchedSort = document.querySelector("#watched-sort");
const emptyList = document.querySelector("#empty-list");
const filmTemplate = document.querySelector("#film-template");
const starTemplate = document.querySelector("#star-template");
const maxRating = 10;
const filmEntries = new WeakMap();
const alphabet = new Intl.Collator("ru", { sensitivity: "base", numeric: true });
const filmComparators = {
  title: (first, second) => alphabet.compare(first.title, second.title),
  genre: (first, second) => alphabet.compare(first.genre ?? first.category, second.genre ?? second.category),
  "rating-asc": (first, second) => compareRatings(first, second, 1),
  "rating-desc": (first, second) => compareRatings(first, second, -1),
  "date-asc": (first, second) => first.dateAdded.localeCompare(second.dateAdded),
  "date-desc": (first, second) => second.dateAdded.localeCompare(first.dateAdded),
};
const builtInGenreEmojis = new Map([
  ["аниме", "🌸"],
  ["биография", "👤"],
  ["боевик", "💥"],
  ["вестерн", "🤠"],
  ["военный", "🎖️"],
  ["детектив", "🔎"],
  ["драма", "🎭"],
  ["история", "🏛️"],
  ["комедия", "😄"],
  ["криминал", "🚔"],
  ["мелодрама", "💞"],
  ["мультфильм", "🖍️"],
  ["приключения", "🧭"],
  ["триллер", "😰"],
  ["ужасы", "👻"],
  ["фантастика", "🚀"],
  ["фэнтези", "🪄"],
]);
let genreEmojis = builtInGenreEmojis;
let shownCustomGenres;
let activeGenreSelect;
let watchSelection;
let ratingSelection;
let commentSelection;
let pendingDeletion;
let newestOrder = 0;
let watchlistResults = new Set();
let remainingRecommendations = [];
let recommendedEntry;

function compareRatings(first, second, direction) {
  const a = first.rating ?? null;
  const b = second.rating ?? null;
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return direction * (a - b);
}

function sortFilmList(list, mode) {
  const compare = filmComparators[mode];
  const sorted = Array.from(list.children).sort((first, second) => {
    const a = filmEntries.get(first);
    const b = filmEntries.get(second);
    const difference = compare ? compare(a.film, b.film) : 0;
    return difference || (mode === "date-asc" ? b.order - a.order : a.order - b.order);
  });
  const focused = list.contains(document.activeElement) ? document.activeElement : null;
  sorted.forEach((entry, index) => {
    const current = list.children[index];
    if (entry !== current) list.insertBefore(entry, current);
  });
  if (focused && focused !== document.activeElement) focused.focus();
}

for (const [select, list, otherSelect, otherList] of [
  [watchedSort, filmList, watchlistSort, watchlist],
  [watchlistSort, watchlist, watchedSort, filmList],
]) {
  select.addEventListener("change", () => {
    const mode = select.value;
    sortFilmList(list, mode);
    if (mode === "rating-asc" || mode === "rating-desc") {
      otherSelect.value = mode;
      sortFilmList(otherList, mode);
    }
    saveViewPreferences();
  });
}

for (const [button, search] of [[watchedSearchToggle, watchedSearch], [watchlistSearchToggle, watchlistSearch]]) {
  const panel = document.getElementById(button.getAttribute("aria-controls"));
  button.addEventListener("click", () => {
    const open = panel.hidden;
    panel.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    if (open) search.focus();
  });
}

for (const filter of [watchedRatingFilter, watchlistRatingFilter]) {
  for (let score = 1; score <= maxRating; score++) {
    filter.add(new Option(`От ${score}`, String(score)));
  }
}

function nameKey(name) {
  return name.trim().toLocaleLowerCase("ru");
}

function filmSearchKey(value) {
  return nameKey(value).replaceAll("ё", "е");
}

function capitalizeName(name) {
  return name.charAt(0).toLocaleUpperCase("ru") + name.slice(1);
}

function capitalizeFilmTitle(title) {
  return title.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase("ru"));
}

function genreLabel(genre) {
  const emoji = genreEmojis.get(nameKey(genre)) ?? "🎬";
  return `${emoji} ${capitalizeName(genre)}`;
}

function showSelectedGenre(select) {
  select.nextElementSibling.textContent = select.selectedOptions[0]?.textContent ?? "";
}

for (const select of genreSelects) {
  select.addEventListener("input", () => showSelectedGenre(select));
  select.addEventListener("change", () => showSelectedGenre(select));
  select.form.addEventListener("reset", () => queueMicrotask(() => showSelectedGenre(select)));
}

function showGenreOptions(customGenres) {
  if (shownCustomGenres?.length === customGenres.length && customGenres.every((genre, index) =>
    shownCustomGenres[index].name === genre.name && shownCustomGenres[index].emoji === genre.emoji
  )) return;

  shownCustomGenres = customGenres;
  genreEmojis = new Map(builtInGenreEmojis);
  const names = Array.from(builtInGenreEmojis.keys(), capitalizeName);
  for (const { name, emoji } of customGenres) {
    genreEmojis.set(nameKey(name), emoji);
    names.push(name);
  }
  for (const select of genreSelects) {
    const selected = select.value;
    const options = names.map((name) => new Option(genreLabel(name), name));
    select.replaceChildren(select.options[0], ...options);
    select.value = selected;
    showSelectedGenre(select);
  }
  names.sort(alphabet.compare);
  for (const select of [watchedGenreFilter, watchlistGenreFilter]) {
    const selected = select.value;
    const options = names.map((name) => new Option(genreLabel(name), nameKey(name)));
    select.replaceChildren(select.options[0], ...options);
    select.value = genreEmojis.has(selected) ? selected : "";
    showSelectedGenre(select);
  }
}

function setActiveView(showWatchlist) {
  watchedView.hidden = showWatchlist;
  watchlistView.hidden = !showWatchlist;
  viewHeading.textContent = showWatchlist ? "Хочу посмотреть" : "Просмотренные";
  viewSwitch.textContent = showWatchlist ? "Просмотренные" : "Хочу посмотреть";
}

function saveViewPreferences() {
  try {
    localStorage.setItem(viewPreferencesKey, JSON.stringify({
      showWatchlist: !watchlistView.hidden,
      watchedSort: watchedSort.value,
      watchlistSort: watchlistSort.value,
      watchedGenre: watchedGenreFilter.value,
      watchedRating: watchedRatingFilter.value,
      watchlistGenre: watchlistGenreFilter.value,
      watchlistRating: watchlistRatingFilter.value,
      watchlistSource: watchlistSourceFilter.value,
    }));
  } catch {
    // The current view still works when preferences cannot be saved.
  }
}

function restoreViewPreferences() {
  try {
    const preferences = JSON.parse(localStorage.getItem(viewPreferencesKey) ?? "{}");
    setActiveView(preferences.showWatchlist === true);
    for (const [select, value] of [
      [watchedSort, preferences.watchedSort],
      [watchlistSort, preferences.watchlistSort],
      [watchedGenreFilter, preferences.watchedGenre],
      [watchedRatingFilter, preferences.watchedRating],
      [watchlistGenreFilter, preferences.watchlistGenre],
      [watchlistRatingFilter, preferences.watchlistRating],
      [watchlistSourceFilter, preferences.watchlistSource],
    ]) {
      if (Array.from(select.options).some((option) => option.value === value)) {
        select.value = value;
      }
    }
    showSelectedGenre(watchedGenreFilter);
    showSelectedGenre(watchlistGenreFilter);
  } catch {
    // Leave the page defaults in place if preferences cannot be read.
  }
}

viewSwitch.addEventListener("click", () => {
  setActiveView(watchlistView.hidden);
  saveViewPreferences();
});

function entriesByFilmId(list) {
  return new Map(Array.from(list.children, (entry) => [filmEntries.get(entry).film.id, entry]));
}

function resetWatchlistRecommendation() {
  const restoreFocus = watchlistRecommendation.contains(document.activeElement);
  remainingRecommendations = [];
  recommendedEntry = undefined;
  watchlistRecommendation.hidden = true;
  pickWatchlistFilm.hidden = false;
  if (restoreFocus) (pickWatchlistFilm.disabled ? watchlistSearch : pickWatchlistFilm).focus();
}

function recommendWatchlistFilm() {
  if (!watchlistResults.size) return;
  if (!remainingRecommendations.length) {
    const seen = new Set();
    for (const entry of watchlistResults) {
      const { film } = filmEntries.get(entry);
      const key = JSON.stringify([nameKey(film.title), nameKey(film.genre)]);
      if (seen.has(key)) continue;
      seen.add(key);
      remainingRecommendations.push(entry);
    }
  }
  const index = Math.floor(Math.random() * remainingRecommendations.length);
  [recommendedEntry] = remainingRecommendations.splice(index, 1);
  const { film, fromCatalog } = filmEntries.get(recommendedEntry);
  recommendationTitle.textContent = film.title;
  recommendationGenre.textContent = genreLabel(film.genre);
  showWatchlistRating(recommendationRating, film, fromCatalog);
  const hasMore = remainingRecommendations.length > 0;
  recommendationStatus.hidden = hasMore;
  nextWatchlistFilm.textContent = hasMore ? "Другой фильм" : "Подобрать заново";
  pickWatchlistFilm.hidden = true;
  watchlistRecommendation.hidden = false;
  recommendationTitle.focus();
}

pickWatchlistFilm.addEventListener("click", recommendWatchlistFilm);
nextWatchlistFilm.addEventListener("click", recommendWatchlistFilm);
watchRecommendedFilm.addEventListener("click", () => {
  if (recommendedEntry) openWatchDialog(recommendedEntry);
});

function matchesFilm(film, query, genre, minimumRating) {
  return (!genre || nameKey(film.genre ?? film.category) === genre) &&
    (!minimumRating || film.rating >= minimumRating) &&
    filmSearchKey(film.title).includes(query);
}

function updateWatchedResults() {
  const query = filmSearchKey(watchedSearch.value);
  const genre = watchedGenreFilter.value;
  const minimumRating = Number(watchedRatingFilter.value);
  const hasFilters = Boolean(query || genre || minimumRating);
  const focusedFilm = document.activeElement?.closest("#film-list > li");
  let hasResults = false;

  for (const entry of filmList.children) {
    entry.hidden = !matchesFilm(filmEntries.get(entry).film, query, genre, minimumRating);
    if (!entry.hidden) hasResults = true;
  }

  formStatus.textContent = "";
  watchedSearchToggle.classList.toggle("has-filters", hasFilters);
  emptyList.textContent = hasFilters ? "Фильмы не найдены" : "Фильмов пока нет.";
  emptyList.hidden = hasResults;
  if (focusedFilm?.hidden) (watchedSearchPanel.hidden ? watchedSearchToggle : watchedSearch).focus();
}

function updateWatchlistResults() {
  const query = filmSearchKey(watchlistSearch.value);
  const genre = watchlistGenreFilter.value;
  const minimumRating = Number(watchlistRatingFilter.value);
  const source = watchlistSourceFilter.value;
  const hasFilters = Boolean(query || genre || minimumRating || source);
  const results = new Set();
  for (const entry of watchlist.children) {
    const { film, fromCatalog } = filmEntries.get(entry);
    const matchesSource = !source || source === (fromCatalog ? "catalog" : "personal");
    const hasRatingSource = !minimumRating || fromCatalog;
    entry.hidden = !(matchesSource && hasRatingSource && matchesFilm(film, query, genre, minimumRating));
    if (!entry.hidden) results.add(entry);
  }
  watchlistSearchToggle.classList.toggle("has-filters", hasFilters);
  emptyWatchlist.textContent = hasFilters ? "Фильмы не найдены" : "В списке пока нет фильмов.";
  emptyWatchlist.hidden = results.size > 0;
  pickWatchlistFilm.disabled = results.size === 0;
  if (recommendedEntry && (results.size !== watchlistResults.size || [...results].some((entry) => !watchlistResults.has(entry)))) {
    resetWatchlistRecommendation();
  }
  watchlistResults = results;
}

function applyWatchlistFilters() {
  resetWatchlistRecommendation();
  updateWatchlistResults();
}

for (const [search, genre, filters, resetId, apply] of [
  [watchedSearch, watchedGenreFilter, watchedFilters, "reset-watched-filters", updateWatchedResults],
  [watchlistSearch, watchlistGenreFilter, watchlistFilters, "reset-watchlist-filters", applyWatchlistFilters],
]) {
  search.addEventListener("input", apply);
  genre.addEventListener("change", () => showSelectedGenre(genre));
  for (const filter of filters) {
    filter.addEventListener("change", () => {
      apply();
      saveViewPreferences();
    });
  }
  document.getElementById(resetId).addEventListener("click", () => {
    search.value = "";
    for (const filter of filters) filter.value = "";
    showSelectedGenre(genre);
    apply();
    saveViewPreferences();
  });
}

function visibleNeighbor(entry) {
  const visible = Array.from(entry.parentElement.children).filter((item) => !item.hidden);
  const index = visible.indexOf(entry);
  return visible[index + 1] ?? visible[index - 1];
}

function removeWatchlistEntry(entry, restoreFocus = entry.contains(document.activeElement)) {
  if (watchDialog.open && watchSelection.entry === entry) {
    if (ratingDialog.open && ratingSelection.field?.form === watchForm) ratingDialog.close();
    if (commentDialog.open && commentSelection.field?.form === watchForm) commentDialog.close();
    watchDialog.close();
    restoreFocus = true;
  }

  const neighbor = restoreFocus ? visibleNeighbor(entry) : null;
  entry.remove();
  updateWatchlistResults();
  if (restoreFocus) (neighbor?.querySelector(".mark-watched") ?? watchlistTitleInput).focus();
}

function showWatchlistRating(rating, film, fromCatalog) {
  rating.hidden = !fromCatalog;
  if (fromCatalog) {
    const score = film.rating.toLocaleString("ru-RU", { minimumFractionDigits: 1 });
    rating.textContent = `Кинопоиск ${score}`;
  }
}

function openWatchDialog(entry) {
  const { film, fromCatalog } = filmEntries.get(entry);
  watchSelection = { film, entry, fromCatalog };
  watchFilmTitle.textContent = film.title;
  watchError.textContent = "";
  watchForm.reset();
  watchDialog.showModal();
}

function createWatchlistEntry(film, order, fromCatalog = false) {
  const entry = watchlistFilmTemplate.content.firstElementChild.cloneNode(true);
  filmEntries.set(entry, { film, order, fromCatalog });
  entry.querySelector(".film-title").textContent = film.title;
  entry.querySelector(".film-category").textContent = genreLabel(film.genre);
  showWatchlistRating(entry.querySelector(".film-rating"), film, fromCatalog);

  const button = entry.querySelector(".mark-watched");
  button.setAttribute("aria-label", `Просмотрел фильм «${film.title}»`);
  button.addEventListener("click", () => openWatchDialog(entry));

  if (!fromCatalog) {
    const removeButton = entry.querySelector(".remove-watchlist");
    const error = entry.querySelector(".film-error");
    removeButton.hidden = false;
    removeButton.setAttribute("aria-label", `Убрать из планов фильм «${film.title}»`);
    removeButton.addEventListener("click", () => {
      error.textContent = "";
      try {
        const library = readLibrary();
        const index = library.watchlistFilms.findIndex((savedFilm) => savedFilm.id === film.id);
        if (index !== -1) {
          library.watchlistFilms.splice(index, 1);
          saveLibrary(library);
        }
      } catch {
        error.textContent = "Не удалось убрать фильм из планов.";
        return;
      }
      removeWatchlistEntry(entry, true);
    });
  }

  return entry;
}

function showWatchlist(watchlistFilms, watchedCatalogIds) {
  const existing = entriesByFilmId(watchlist);
  const watchedIds = new Set(watchedCatalogIds);
  const catalogFilms = kinopoiskTop100.filter((film) => !watchedIds.has(film.id));
  const films = [...watchlistFilms, ...catalogFilms];
  films.forEach((film, order) => {
    const entry = existing.get(film.id);
    if (entry) {
      existing.delete(film.id);
      filmEntries.get(entry).order = order;
    } else {
      watchlist.append(createWatchlistEntry(film, order, order >= watchlistFilms.length));
    }
  });
  for (const entry of existing.values()) removeWatchlistEntry(entry);
  sortFilmList(watchlist, watchlistSort.value);
  updateWatchlistResults();
}

function setupRating() {
  const stars = ratingForm.querySelector(".rating-stars");
  let selectedScore = null;

  function showRating(score = Number(ratingForm.elements.rating.value)) {
    Array.from(stars.children).forEach((star, index) => {
      star.lastElementChild.textContent = index < score ? "★" : "☆";
    });
  }

  for (let score = 1; score <= maxRating; score++) {
    const star = starTemplate.content.firstElementChild.cloneNode(true);
    const input = star.querySelector("input");
    input.value = score;
    input.setAttribute("aria-label", `${score} из ${maxRating}`);
    star.style.setProperty("--star-scale", (14 + score * 2) / 44);
    star.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") showRating(score);
    });
    star.addEventListener("pointerleave", () => showRating());
    stars.append(star);
  }

  function setRating(score) {
    for (const input of ratingForm.elements.rating) {
      input.checked = Number(input.value) === score;
    }
    selectedScore = score;
    showRating();
  }

  stars.addEventListener("click", (event) => {
    const star = event.target;
    if (star.name === "rating" && Number(star.value) === selectedScore) setRating(null);
  });
  stars.addEventListener("keydown", (event) => {
    if (event.key !== " " || !event.target.checked) return;
    event.preventDefault();
    setRating(null);
  });
  stars.addEventListener("change", () => {
    selectedScore = Number(ratingForm.elements.rating.value);
    showRating();
  });

  return setRating;
}

const setRatingStars = setupRating();

function openRatingDialog(title, score, selection) {
  ratingSelection = selection;
  ratingFilmTitle.textContent = title;
  ratingError.textContent = "";
  setRatingStars(score);
  selection.button.focus();
  ratingDialog.showModal();
}

for (const draftForm of [form, watchForm]) {
  const button = draftForm.querySelector(".rating-trigger");
  const field = draftForm.elements.rating;
  button.addEventListener("click", () => {
    const title = draftForm === watchForm ? watchSelection.film.title : titleInput.value.trim();
    const score = field.value ? Number(field.value) : null;
    openRatingDialog(title ? capitalizeFilmTitle(title) : "Оценка фильма", score, { button, field });
  });
  draftForm.addEventListener("reset", () => {
    field.value = "";
    showFilmRating(button, null, "Оценка");
  });

  const commentButton = draftForm.querySelector(".comment-trigger");
  const commentField = draftForm.elements.comment;
  commentButton.addEventListener("click", () => {
    openCommentDialog(commentField.value, { button: commentButton, field: commentField });
  });
  draftForm.addEventListener("reset", () => {
    commentField.value = "";
    showCommentButton(commentButton, "");
  });
}

function readLibrary() {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
  const library = Array.isArray(saved) ? { films: saved, watchedCatalogIds: [] } : saved;
  library.customGenres ??= [];
  library.watchlistFilms ??= [];
  // Records from the first version had no IDs. The next save persists these IDs.
  library.films = library.films.map((film, index) => ({ ...film, id: film.id ?? `legacy-${index}` }));
  return library;
}

function saveLibrary(library) {
  localStorage.setItem(storageKey, JSON.stringify(library));
}

function changeFilm(id, changes, error) {
  error.textContent = "";
  try {
    const library = readLibrary();
    const { films } = library;
    const index = films.findIndex((film) => film.id === id);
    if (index === -1) {
      error.textContent = "Фильм уже отсутствует в списке.";
      return false;
    }

    if (changes === null) {
      films.splice(index, 1);
    } else {
      Object.assign(films[index], changes);
    }
    saveLibrary(library);
    return true;
  } catch {
    error.textContent = "Не удалось сохранить изменения в браузере.";
    return false;
  }
}

function showFilmRating(button, score, emptyLabel = "Не оценено") {
  if (score === null) {
    button.textContent = emptyLabel;
    button.setAttribute("aria-label", "Поставить оценку. Не оценено");
  } else {
    const value = document.createElement("span");
    value.className = "film-rating-value";
    value.textContent = score;
    value.style.setProperty("--rating-hue", `${(score - 1) * 120 / (maxRating - 1)}deg`);
    const stars = document.createElement("span");
    stars.className = "film-rating-stars";
    stars.textContent = "★".repeat(score) + "☆".repeat(maxRating - score);
    button.replaceChildren(value, stars);
    button.setAttribute("aria-label", `Изменить оценку. ${score} из ${maxRating}`);
  }
}

function showCommentButton(button, comment) {
  button.classList.toggle("has-comment", Boolean(comment));
  button.setAttribute("aria-label", comment ? "Комментарий. Есть текст" : "Комментарий");
}

function openCommentDialog(comment, selection) {
  commentSelection = selection;
  commentText.value = comment ?? "";
  commentError.textContent = "";
  selection.button.focus();
  commentDialog.showModal();
  commentText.setSelectionRange(0, 0);
  commentText.scrollTop = 0;
}

function removeFilmEntry(entry, restoreFocus = entry.contains(document.activeElement)) {
  if (ratingDialog.open && ratingSelection.film?.id === filmEntries.get(entry).film.id) {
    ratingDialog.close();
    restoreFocus = true;
  }
  if (commentDialog.open && entry.contains(commentSelection.button)) {
    commentDialog.close();
    restoreFocus = true;
  }
  if (deleteFilmDialog.open && pendingDeletion === entry) {
    deleteFilmDialog.close();
    restoreFocus = true;
  }

  const neighbor = restoreFocus ? visibleNeighbor(entry) : null;
  entry.remove();
  updateWatchedResults();
  if (restoreFocus) (neighbor?.querySelector(".delete-film") ?? titleInput).focus();
}

function createFilmEntry(film, order) {
  const entry = filmTemplate.content.firstElementChild.cloneNode(true);
  filmEntries.set(entry, { film, order });
  entry.querySelector(".film-title").textContent = film.title;
  entry.querySelector(".film-category").textContent = genreLabel(film.category);
  const ratingButton = entry.querySelector(".edit-rating");
  showFilmRating(ratingButton, film.rating);

  const date = entry.querySelector(".film-date");
  date.dateTime = film.dateAdded;
  date.textContent = film.dateAdded.split("-").reverse().join(".");
  date.setAttribute("aria-label", `Добавлено ${date.textContent}`);

  const commentButton = entry.querySelector(".edit-comment");
  showCommentButton(commentButton, film.comment);
  const deleteButton = entry.querySelector(".delete-film");
  deleteButton.setAttribute("aria-label", `Удалить фильм «${film.title}»`);

  ratingButton.addEventListener("click", () => {
    openRatingDialog(film.title, film.rating, { button: ratingButton, film });
  });

  commentButton.addEventListener("click", () => {
    openCommentDialog(film.comment, { button: commentButton, film });
  });

  deleteButton.addEventListener("click", () => {
    pendingDeletion = entry;
    deleteFilmName.textContent = film.title;
    deleteFilmError.textContent = "";
    deleteButton.focus();
    deleteFilmDialog.showModal();
  });

  return entry;
}

function updateFilmEntry(entry, savedFilm, order) {
  const data = filmEntries.get(entry);
  const { film } = data;
  data.order = order;
  if (film.rating !== savedFilm.rating) {
    if (ratingDialog.open && ratingSelection.film === film &&
        ratingForm.elements.rating.value === String(film.rating ?? "")) {
      setRatingStars(savedFilm.rating);
    }
    film.rating = savedFilm.rating;
    showFilmRating(entry.querySelector(".edit-rating"), film.rating);
  }
  if (film.comment !== savedFilm.comment) {
    if (commentDialog.open && commentSelection.film === film && commentText.value === (film.comment ?? "")) {
      commentText.value = savedFilm.comment ?? "";
    }
    film.comment = savedFilm.comment;
    showCommentButton(entry.querySelector(".edit-comment"), film.comment);
  }
}

function showFilms(films) {
  const existing = entriesByFilmId(filmList);
  films.forEach((film, order) => {
    const entry = existing.get(film.id);
    if (entry) {
      existing.delete(film.id);
      updateFilmEntry(entry, film, order);
    } else {
      filmList.append(createFilmEntry(film, order));
    }
  });
  for (const entry of existing.values()) removeFilmEntry(entry);
  sortFilmList(filmList, watchedSort.value);
  updateWatchedResults();
}

function showLibrary(library) {
  showGenreOptions(library.customGenres);
  showFilms(library.films);
  showWatchlist(library.watchlistFilms, library.watchedCatalogIds);
}

window.addEventListener("storage", (event) => {
  if (event.storageArea !== localStorage || (event.key !== storageKey && event.key !== null)) return;

  try {
    showLibrary(readLibrary());
  } catch {
    formError.textContent = "Не удалось обновить список фильмов.";
  }
});

function prependFilm(film) {
  const entry = createFilmEntry(film, --newestOrder);
  filmList.prepend(entry);
  sortFilmList(filmList, watchedSort.value);
  updateWatchedResults();
  return entry;
}

function localDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function readFilmTitle(input) {
  const title = input.value.trim();
  if (!title) {
    input.setCustomValidity("Введите название фильма.");
    input.reportValidity();
  }
  return capitalizeFilmTitle(title);
}

for (const field of document.querySelectorAll("[data-required-message]")) {
  field.addEventListener("invalid", () => {
    if (field.validity.valueMissing) field.setCustomValidity(field.dataset.requiredMessage);
  });
  field.addEventListener("input", () => field.setCustomValidity(""));
  field.addEventListener("change", () => field.setCustomValidity(""));
  field.form.addEventListener("reset", () => field.setCustomValidity(""));
}

for (const button of document.querySelectorAll("[data-genre-target]")) {
  button.addEventListener("click", () => {
    activeGenreSelect = document.getElementById(button.dataset.genreTarget);
    genreForm.reset();
    genreError.textContent = "";
    button.focus();
    genreDialog.showModal();
  });
}

document.querySelector("#cancel-genre").addEventListener("click", () => genreDialog.close());

genreForm.addEventListener("submit", (event) => {
  event.preventDefault();
  genreError.textContent = "";
  const name = capitalizeName(genreNameInput.value.trim());
  const key = nameKey(name);
  if (!name) {
    genreNameInput.setCustomValidity("Введите название жанра.");
    genreNameInput.reportValidity();
    return;
  }

  let library;
  try {
    library = readLibrary();
    const duplicate = builtInGenreEmojis.has(key) ||
      library.customGenres.some((genre) => nameKey(genre.name) === key);
    if (duplicate) {
      genreNameInput.setCustomValidity("Такой жанр уже есть.");
      genreNameInput.reportValidity();
      return;
    }

    const emoji = genreForm.elements.emoji.value;
    library.customGenres.push({ name, emoji });
    saveLibrary(library);
  } catch {
    genreError.textContent = "Не удалось сохранить жанр в браузере.";
    return;
  }

  showGenreOptions(library.customGenres);
  activeGenreSelect.value = name;
  activeGenreSelect.setCustomValidity("");
  showSelectedGenre(activeGenreSelect);
  genreDialog.close();
});

watchlistForm.addEventListener("submit", (event) => {
  event.preventDefault();
  watchlistError.textContent = "";
  const title = readFilmTitle(watchlistTitleInput);
  if (!title) return;

  const film = {
    id: crypto.randomUUID(),
    title,
    genre: watchlistForm.elements.genre.value,
  };

  try {
    const library = readLibrary();
    const titleKey = nameKey(film.title);
    const genre = nameKey(film.genre);
    const duplicate = library.watchlistFilms.some((savedFilm) =>
      nameKey(savedFilm.title) === titleKey && nameKey(savedFilm.genre) === genre
    );
    if (duplicate) {
      watchlistError.textContent = "Такой фильм с этим жанром уже есть в списке.";
      return;
    }

    library.watchlistFilms.unshift(film);
    saveLibrary(library);
  } catch {
    watchlistError.textContent = "Не удалось сохранить фильм в браузере.";
    return;
  }

  watchlist.prepend(createWatchlistEntry(film, --newestOrder));
  sortFilmList(watchlist, watchlistSort.value);
  updateWatchlistResults();
  watchlistForm.reset();
  watchlistTitleInput.focus();
});

document.querySelector("#cancel-watch").addEventListener("click", () => watchDialog.close());
document.querySelector("#cancel-rating").addEventListener("click", () => ratingDialog.close());
document.querySelector("#cancel-comment").addEventListener("click", () => commentDialog.close());
document.querySelector("#cancel-delete-film").addEventListener("click", () => deleteFilmDialog.close());

deleteFilmForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!deleteFilmDialog.open) return;

  const { film } = filmEntries.get(pendingDeletion);
  if (!changeFilm(film.id, null, deleteFilmError)) return;
  deleteFilmDialog.close();
  removeFilmEntry(pendingDeletion, true);
});

commentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!commentDialog.open) return;

  const { button, field, film } = commentSelection;
  const comment = commentText.value.trim();
  if (field) {
    field.value = comment;
  } else {
    if (!changeFilm(film.id, { comment }, commentError)) return;
    film.comment = comment;
  }

  showCommentButton(button, comment);
  commentDialog.close();
});

ratingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!ratingDialog.open) return;

  const { button, field, film } = ratingSelection;
  const selected = ratingForm.elements.rating.value;
  const rating = selected ? Number(selected) : null;
  if (field) {
    field.value = selected;
    showFilmRating(button, rating);
    ratingDialog.close();
    return;
  }

  if (!changeFilm(film.id, { rating }, ratingError)) return;
  film.rating = rating;
  showFilmRating(button, rating);
  ratingDialog.close();
  sortFilmList(filmList, watchedSort.value);
  updateWatchedResults();
});

watchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!watchDialog.open) return;

  watchError.textContent = "";
  const { film: selectedFilm, entry, fromCatalog } = watchSelection;
  const fields = new FormData(watchForm);
  const rating = fields.get("rating");
  let library;
  let film;

  try {
    library = readLibrary();
    const personalIndex = fromCatalog ? -1 : library.watchlistFilms.findIndex((film) => film.id === selectedFilm.id);
    const canTransfer = fromCatalog ? !library.watchedCatalogIds.includes(selectedFilm.id) : personalIndex !== -1;
    if (canTransfer) {
      film = {
        id: fromCatalog ? `kinopoisk-${selectedFilm.id}` : selectedFilm.id,
        title: selectedFilm.title,
        category: selectedFilm.genre,
        rating: rating ? Number(rating) : null,
        dateAdded: localDate(),
        comment: fields.get("comment").trim(),
      };
      library.films.unshift(film);
      if (fromCatalog) {
        library.watchedCatalogIds.push(selectedFilm.id);
      } else {
        library.watchlistFilms.splice(personalIndex, 1);
      }
      saveLibrary(library);
    }
  } catch {
    watchError.textContent = "Не удалось перенести фильм в просмотренные.";
    return;
  }

  if (film) {
    prependFilm(film);
  } else {
    showFilms(library.films);
  }
  removeWatchlistEntry(entry, true);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  formError.textContent = "";
  formStatus.textContent = "";

  const fields = new FormData(form);
  const title = readFilmTitle(titleInput);
  if (!title) return;

  const rating = fields.get("rating");
  const film = {
    id: crypto.randomUUID(),
    title,
    category: fields.get("category"),
    rating: rating ? Number(rating) : null,
    dateAdded: localDate(),
    comment: fields.get("comment").trim(),
  };

  try {
    const library = readLibrary();
    library.films.unshift(film);
    saveLibrary(library);
  } catch {
    formError.textContent = "Не удалось сохранить фильм в браузере.";
    return;
  }

  const entry = prependFilm(film);
  if (entry.hidden) formStatus.textContent = "Фильм добавлен. Его скрывают текущие условия поиска.";
  form.reset();
  titleInput.focus();
});

try {
  const library = readLibrary();
  showGenreOptions(library.customGenres);
  restoreViewPreferences();
  showFilms(library.films);
  showWatchlist(library.watchlistFilms, library.watchedCatalogIds);
} catch {
  showGenreOptions([]);
  restoreViewPreferences();
  emptyList.hidden = true;
  formError.textContent = "Не удалось загрузить список фильмов.";
  showWatchlist([], []);
}
