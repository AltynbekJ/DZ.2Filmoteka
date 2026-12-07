"use strict";

const storageKey = "filmoteka.films";
const viewSwitch = document.querySelector("#view-switch");
const viewHeading = document.querySelector("#view-heading");
const watchedView = document.querySelector("#watched-view");
const watchlistView = document.querySelector("#watchlist-view");
const watchlist = document.querySelector("#watchlist");
const emptyWatchlist = document.querySelector("#empty-watchlist");
const watchlistFilmTemplate = document.querySelector("#watchlist-film-template");
const watchDialog = document.querySelector("#watch-dialog");
const watchForm = document.querySelector("#watch-form");
const watchFilmTitle = document.querySelector("#watch-film-title");
const watchError = document.querySelector("#watch-error");
const form = document.querySelector("#film-form");
const titleInput = document.querySelector("#title");
const genreSelect = document.querySelector("#category");
const genreDialog = document.querySelector("#genre-dialog");
const genreForm = document.querySelector("#genre-form");
const genreNameInput = document.querySelector("#genre-name");
const genreError = document.querySelector("#genre-error");
const formError = document.querySelector("#form-error");
const filmList = document.querySelector("#film-list");
const emptyList = document.querySelector("#empty-list");
const filmTemplate = document.querySelector("#film-template");
const starTemplate = document.querySelector("#star-template");
const maxRating = 10;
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
let watchSelection;

function genreKey(name) {
  return name.trim().toLocaleLowerCase("ru");
}

function capitalizeGenre(name) {
  return name.charAt(0).toLocaleUpperCase("ru") + name.slice(1);
}

function genreLabel(genre) {
  const emoji = genreEmojis.get(genreKey(genre)) ?? "🎬";
  return `${emoji} ${capitalizeGenre(genre)}`;
}

function showGenreOptions(customGenres) {
  genreEmojis = new Map(builtInGenreEmojis);
  const names = Array.from(builtInGenreEmojis.keys(), capitalizeGenre);
  for (const { name, emoji } of customGenres) {
    genreEmojis.set(genreKey(name), emoji);
    names.push(name);
  }
  const options = names.map((name) => new Option(genreLabel(name), name));
  genreSelect.replaceChildren(genreSelect.options[0], ...options);
}

viewSwitch.addEventListener("click", () => {
  const showWatchlist = watchlistView.hidden;
  watchedView.hidden = showWatchlist;
  watchlistView.hidden = !showWatchlist;
  viewHeading.textContent = showWatchlist ? "Хочу посмотреть" : "Просмотренные";
  viewSwitch.textContent = showWatchlist ? "Просмотренные" : "Хочу посмотреть";
});

function createWatchlistEntry(film) {
  const entry = watchlistFilmTemplate.content.firstElementChild.cloneNode(true);
  entry.querySelector(".film-title").textContent = film.title;
  entry.querySelector(".film-category").textContent = genreLabel(film.genre);
  const rating = film.rating.toLocaleString("ru-RU", { minimumFractionDigits: 1 });
  entry.querySelector(".film-rating").textContent = `Кинопоиск ${rating}`;

  const button = entry.querySelector(".mark-watched");
  button.setAttribute("aria-label", `Просмотрел фильм «${film.title}»`);
  button.addEventListener("click", () => {
    watchSelection = { film, entry };
    watchFilmTitle.textContent = film.title;
    watchError.textContent = "";
    watchForm.reset();
    watchDialog.showModal();
  });

  return entry;
}

function showWatchlist(watchedCatalogIds) {
  const remaining = kinopoiskTop100.filter((film) => !watchedCatalogIds.includes(film.id));
  watchlist.replaceChildren(...remaining.map(createWatchlistEntry));
  emptyWatchlist.hidden = remaining.length > 0;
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
  ratingForm.addEventListener("reset", () => showRating(0));
  clearRating.addEventListener("click", () => {
    const selected = stars.querySelector(":checked");
    if (selected) selected.checked = false;
    showRating();
  });
}

setupRating(form);
setupRating(watchForm);

function readLibrary() {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
  const library = Array.isArray(saved) ? { films: saved, watchedCatalogIds: [] } : saved;
  library.customGenres ??= [];
  // Records from the first version had no IDs. The next save persists these IDs.
  library.films = library.films.map((film, index) => ({ ...film, id: film.id ?? `legacy-${index}` }));
  return library;
}

function saveLibrary(library) {
  localStorage.setItem(storageKey, JSON.stringify(library));
}

function changeFilm(id, comment, error) {
  error.textContent = "";
  try {
    const library = readLibrary();
    const { films } = library;
    const index = films.findIndex((film) => film.id === id);
    if (index === -1) {
      error.textContent = "Фильм уже отсутствует в списке.";
      return false;
    }

    if (comment === null) {
      films.splice(index, 1);
    } else {
      films[index].comment = comment;
    }
    saveLibrary(library);
    return true;
  } catch {
    error.textContent = "Не удалось сохранить изменения в браузере.";
    return false;
  }
}

function createFilmEntry(film) {
  const entry = filmTemplate.content.firstElementChild.cloneNode(true);
  entry.querySelector(".film-title").textContent = film.title;
  entry.querySelector(".film-category").textContent = genreLabel(film.category);
  const rating = entry.querySelector(".film-rating");
  if (film.rating === null) {
    rating.textContent = "Не оценено";
  } else {
    rating.textContent = "★".repeat(film.rating) + "☆".repeat(maxRating - film.rating);
    rating.setAttribute("role", "img");
    rating.setAttribute("aria-label", `Оценка ${film.rating} из ${maxRating}`);
  }

  const date = entry.querySelector(".film-date");
  date.dateTime = film.dateAdded;
  date.textContent = film.dateAdded.split("-").reverse().join(".");
  date.setAttribute("aria-label", `Добавлено ${date.textContent}`);

  const comment = entry.querySelector(".film-comment");
  comment.textContent = film.comment;
  comment.hidden = !film.comment;

  const editButton = entry.querySelector(".edit-comment");
  const deleteButton = entry.querySelector(".delete-film");
  const editor = entry.querySelector(".comment-editor");
  const commentInput = editor.elements.comment;
  const error = entry.querySelector(".film-error");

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
    if (changeFilm(film.id, newComment, error)) {
      comment.textContent = newComment;
      comment.hidden = !newComment;
      closeEditor();
    }
  });

  deleteButton.addEventListener("click", () => {
    if (!changeFilm(film.id, null, error)) return;

    const neighbor = entry.nextElementSibling ?? entry.previousElementSibling;
    entry.remove();
    emptyList.hidden = filmList.children.length > 0;
    (neighbor?.querySelector(".delete-film") ?? titleInput).focus();
  });

  return entry;
}

function showFilms(films) {
  filmList.replaceChildren(...films.map(createFilmEntry));
  emptyList.hidden = films.length > 0;
}

function prependFilm(film) {
  filmList.prepend(createFilmEntry(film));
  emptyList.hidden = true;
}

function localDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

titleInput.addEventListener("input", () => titleInput.setCustomValidity(""));

document.querySelector("#add-genre").addEventListener("click", () => {
  genreForm.reset();
  genreNameInput.setCustomValidity("");
  genreError.textContent = "";
  genreDialog.showModal();
});

document.querySelector("#cancel-genre").addEventListener("click", () => genreDialog.close());
genreNameInput.addEventListener("input", () => genreNameInput.setCustomValidity(""));

genreForm.addEventListener("submit", (event) => {
  event.preventDefault();
  genreError.textContent = "";
  const name = capitalizeGenre(genreNameInput.value.trim());
  const key = genreKey(name);
  if (!name) {
    genreNameInput.setCustomValidity("Введите название жанра.");
    genreNameInput.reportValidity();
    return;
  }

  let library;
  try {
    library = readLibrary();
    const duplicate = builtInGenreEmojis.has(key) ||
      library.customGenres.some((genre) => genreKey(genre.name) === key);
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
  genreSelect.value = name;
  genreDialog.close();
  genreSelect.focus();
});

document.querySelector("#cancel-watch").addEventListener("click", () => watchDialog.close());

watchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!watchDialog.open) return;

  watchError.textContent = "";
  const { film: catalogFilm, entry } = watchSelection;
  const fields = new FormData(watchForm);
  const rating = fields.get("rating");
  let library;
  let film;

  try {
    library = readLibrary();
    if (!library.watchedCatalogIds.includes(catalogFilm.id)) {
      film = {
        id: `kinopoisk-${catalogFilm.id}`,
        title: catalogFilm.title,
        category: catalogFilm.genre,
        rating: rating ? Number(rating) : null,
        dateAdded: localDate(),
        comment: fields.get("comment").trim(),
      };
      library.films.unshift(film);
      library.watchedCatalogIds.push(catalogFilm.id);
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
  const title = fields.get("title").trim();
  if (!title) {
    titleInput.setCustomValidity("Введите название фильма.");
    titleInput.reportValidity();
    return;
  }

  const rating = fields.get("rating");
  const film = {
    id: crypto.randomUUID(),
    title: title[0].toLocaleUpperCase("ru") + title.slice(1),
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

try {
  const library = readLibrary();
  showGenreOptions(library.customGenres);
  showFilms(library.films);
  showWatchlist(library.watchedCatalogIds);
} catch {
  showGenreOptions([]);
  emptyList.hidden = true;
  formError.textContent = "Не удалось загрузить список фильмов.";
  showWatchlist([]);
}
