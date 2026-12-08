"use strict";

const storageKey = "filmoteka.films";
const viewPreferencesKey = "filmoteka.viewPreferences";
const viewSwitch = document.querySelector("#view-switch");
const viewHeading = document.querySelector("#view-heading");
const watchedView = document.querySelector("#watched-view");
const watchlistView = document.querySelector("#watchlist-view");
const watchlist = document.querySelector("#watchlist");
const watchlistSort = document.querySelector("#watchlist-sort");
const watchlistForm = document.querySelector("#watchlist-form");
const watchlistTitleInput = document.querySelector("#watchlist-title");
const watchlistError = document.querySelector("#watchlist-error");
const emptyWatchlist = document.querySelector("#empty-watchlist");
const watchlistFilmTemplate = document.querySelector("#watchlist-film-template");
const watchDialog = document.querySelector("#watch-dialog");
const watchForm = document.querySelector("#watch-form");
const watchFilmTitle = document.querySelector("#watch-film-title");
const watchError = document.querySelector("#watch-error");
const ratingDialog = document.querySelector("#rating-dialog");
const ratingForm = document.querySelector("#rating-form");
const ratingFilmTitle = document.querySelector("#rating-film-title");
const ratingError = document.querySelector("#rating-error");
const form = document.querySelector("#film-form");
const titleInput = document.querySelector("#title");
const genreSelects = document.querySelectorAll("[data-genre-field]");
const genreDialog = document.querySelector("#genre-dialog");
const genreForm = document.querySelector("#genre-form");
const genreNameInput = document.querySelector("#genre-name");
const genreError = document.querySelector("#genre-error");
const formError = document.querySelector("#form-error");
const filmList = document.querySelector("#film-list");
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
let activeGenreSelect;
let watchSelection;
let ratingSelection;
let newestOrder = 0;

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
    return difference || a.order - b.order;
  });
  const focused = list.contains(document.activeElement) ? document.activeElement : null;
  sorted.forEach((entry, index) => {
    const current = list.children[index];
    if (entry !== current) list.insertBefore(entry, current);
  });
  if (focused && focused !== document.activeElement) focused.focus();
}

watchlistSort.addEventListener("change", () => {
  sortFilmList(watchlist, watchlistSort.value);
  saveViewPreferences();
});
watchedSort.addEventListener("change", () => {
  sortFilmList(filmList, watchedSort.value);
  saveViewPreferences();
});

function nameKey(name) {
  return name.trim().toLocaleLowerCase("ru");
}

function capitalizeName(name) {
  return name.charAt(0).toLocaleUpperCase("ru") + name.slice(1);
}

function genreLabel(genre) {
  const emoji = genreEmojis.get(nameKey(genre)) ?? "🎬";
  return `${emoji} ${capitalizeName(genre)}`;
}

function showGenreOptions(customGenres) {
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
    ]) {
      if (Array.from(select.options).some((option) => option.value === value)) {
        select.value = value;
      }
    }
  } catch {
    // Leave the page defaults in place if preferences cannot be read.
  }
}

viewSwitch.addEventListener("click", () => {
  setActiveView(watchlistView.hidden);
  saveViewPreferences();
});

function createWatchlistEntry(film, order, fromCatalog = false) {
  const entry = watchlistFilmTemplate.content.firstElementChild.cloneNode(true);
  filmEntries.set(entry, { film, order });
  entry.querySelector(".film-title").textContent = film.title;
  entry.querySelector(".film-category").textContent = genreLabel(film.genre);
  const rating = entry.querySelector(".film-rating");
  rating.hidden = !fromCatalog;
  if (fromCatalog) {
    const score = film.rating.toLocaleString("ru-RU", { minimumFractionDigits: 1 });
    rating.textContent = `Кинопоиск ${score}`;
  }

  const button = entry.querySelector(".mark-watched");
  button.setAttribute("aria-label", `Просмотрел фильм «${film.title}»`);
  button.addEventListener("click", () => {
    watchSelection = { film, entry, fromCatalog };
    watchFilmTitle.textContent = film.title;
    watchError.textContent = "";
    watchForm.reset();
    watchDialog.showModal();
  });

  return entry;
}

function showWatchlist(watchlistFilms, watchedCatalogIds) {
  const catalogEntries = kinopoiskTop100
    .filter((film) => !watchedCatalogIds.includes(film.id))
    .map((film, index) => createWatchlistEntry(film, watchlistFilms.length + index, true));
  const personalEntries = watchlistFilms.map((film, index) => createWatchlistEntry(film, index));
  watchlist.replaceChildren(...personalEntries, ...catalogEntries);
  sortFilmList(watchlist, watchlistSort.value);
  emptyWatchlist.hidden = watchlist.children.length > 0;
}

function setupRating(ratingForm) {
  const stars = ratingForm.querySelector(".rating-stars");
  const clearRating = ratingForm.querySelector(".clear-rating");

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

  stars.addEventListener("change", () => showRating());
  ratingForm.addEventListener("reset", () => {
    showRating(0);
    stars.scrollLeft = 0;
  });
  clearRating.addEventListener("click", () => {
    const selected = stars.querySelector(":checked");
    if (selected) selected.checked = false;
    showRating();
  });

  return (score) => {
    for (const input of ratingForm.elements.rating) {
      input.checked = Number(input.value) === score;
    }
    showRating();
  };
}

setupRating(form);
setupRating(watchForm);
const setEditedRating = setupRating(ratingForm);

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

function showFilmRating(element, score) {
  if (score === null) {
    element.textContent = "Не оценено";
    element.removeAttribute("role");
    element.removeAttribute("aria-label");
  } else {
    element.textContent = "★".repeat(score) + "☆".repeat(maxRating - score);
    const value = document.createElement("span");
    value.className = "film-rating-value";
    value.textContent = score;
    element.append(value);
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", `Оценка ${score} из ${maxRating}`);
  }
}

function removeFilmEntry(entry, restoreFocus = entry.contains(document.activeElement)) {
  if (ratingDialog.open && ratingSelection.film.id === filmEntries.get(entry).film.id) {
    ratingDialog.close();
    restoreFocus = true;
  }

  const neighbor = entry.nextElementSibling ?? entry.previousElementSibling;
  entry.remove();
  emptyList.hidden = filmList.children.length > 0;
  if (restoreFocus) (neighbor?.querySelector(".delete-film") ?? titleInput).focus();
}

function createFilmEntry(film, order) {
  const entry = filmTemplate.content.firstElementChild.cloneNode(true);
  filmEntries.set(entry, { film, order });
  entry.querySelector(".film-title").textContent = film.title;
  entry.querySelector(".film-category").textContent = genreLabel(film.category);
  const ratingElement = entry.querySelector(".film-rating");
  showFilmRating(ratingElement, film.rating);

  const date = entry.querySelector(".film-date");
  date.dateTime = film.dateAdded;
  date.textContent = film.dateAdded.split("-").reverse().join(".");
  date.setAttribute("aria-label", `Добавлено ${date.textContent}`);

  const comment = entry.querySelector(".film-comment");
  comment.textContent = film.comment;
  comment.hidden = !film.comment;

  const editRatingButton = entry.querySelector(".edit-rating");
  const editButton = entry.querySelector(".edit-comment");
  const deleteButton = entry.querySelector(".delete-film");
  const editor = entry.querySelector(".comment-editor");
  const commentInput = editor.elements.comment;
  const error = entry.querySelector(".film-error");

  editRatingButton.addEventListener("click", () => {
    ratingSelection = { film, ratingElement };
    ratingFilmTitle.textContent = film.title;
    ratingError.textContent = "";
    setEditedRating(film.rating);
    editRatingButton.focus();
    ratingDialog.showModal();
  });

  function closeEditor() {
    editor.hidden = true;
    editButton.hidden = false;
    error.textContent = "";
    editButton.focus();
  }

  editButton.addEventListener("click", () => {
    commentInput.value = comment.textContent;
    error.textContent = "";
    editor.hidden = false;
    editButton.hidden = true;
    commentInput.focus();
  });

  editor.querySelector(".cancel-edit").addEventListener("click", closeEditor);
  editor.addEventListener("submit", (event) => {
    event.preventDefault();
    const newComment = commentInput.value.trim();
    if (changeFilm(film.id, { comment: newComment }, error)) {
      comment.textContent = newComment;
      comment.hidden = !newComment;
      closeEditor();
    }
  });

  deleteButton.addEventListener("click", () => {
    if (!changeFilm(film.id, null, error)) return;

    removeFilmEntry(entry, true);
  });

  return entry;
}

window.addEventListener("storage", (event) => {
  if (event.storageArea !== localStorage || (event.key !== storageKey && event.key !== null)) return;

  let savedIds;
  try {
    savedIds = new Set(readLibrary().films.map((film) => film.id));
  } catch {
    return;
  }

  for (const entry of Array.from(filmList.children)) {
    if (!savedIds.has(filmEntries.get(entry).film.id)) removeFilmEntry(entry);
  }
});

function showFilms(films) {
  filmList.replaceChildren(...films.map(createFilmEntry));
  sortFilmList(filmList, watchedSort.value);
  emptyList.hidden = films.length > 0;
}

function prependFilm(film) {
  filmList.prepend(createFilmEntry(film, --newestOrder));
  sortFilmList(filmList, watchedSort.value);
  emptyList.hidden = true;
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
  return capitalizeName(title);
}

for (const input of [titleInput, watchlistTitleInput]) {
  input.addEventListener("input", () => input.setCustomValidity(""));
}

for (const button of document.querySelectorAll("[data-genre-target]")) {
  button.addEventListener("click", () => {
    activeGenreSelect = document.getElementById(button.dataset.genreTarget);
    genreForm.reset();
    genreNameInput.setCustomValidity("");
    genreError.textContent = "";
    genreDialog.showModal();
  });
}

document.querySelector("#cancel-genre").addEventListener("click", () => genreDialog.close());
genreNameInput.addEventListener("input", () => genreNameInput.setCustomValidity(""));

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
  genreDialog.close();
  activeGenreSelect.focus();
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
  emptyWatchlist.hidden = true;
  watchlistForm.reset();
  watchlistTitleInput.focus();
});

document.querySelector("#cancel-watch").addEventListener("click", () => watchDialog.close());
document.querySelector("#cancel-rating").addEventListener("click", () => ratingDialog.close());

ratingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!ratingDialog.open) return;

  const { film, ratingElement } = ratingSelection;
  const selected = ratingForm.elements.rating.value;
  const rating = selected ? Number(selected) : null;
  if (changeFilm(film.id, { rating }, ratingError)) {
    film.rating = rating;
    showFilmRating(ratingElement, rating);
    ratingDialog.close();
    sortFilmList(filmList, watchedSort.value);
  }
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
  const neighbor = entry.nextElementSibling ?? entry.previousElementSibling;
  watchDialog.close();
  entry.remove();
  emptyWatchlist.hidden = watchlist.children.length > 0;
  (neighbor?.querySelector(".mark-watched") ?? viewSwitch).focus();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  formError.textContent = "";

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

  prependFilm(film);
  form.reset();
  titleInput.focus();
});

restoreViewPreferences();

try {
  const library = readLibrary();
  showGenreOptions(library.customGenres);
  showFilms(library.films);
  showWatchlist(library.watchlistFilms, library.watchedCatalogIds);
} catch {
  showGenreOptions([]);
  emptyList.hidden = true;
  formError.textContent = "Не удалось загрузить список фильмов.";
  showWatchlist([], []);
}
