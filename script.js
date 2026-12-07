"use strict";

const storageKey = "filmoteka.films";
const viewSwitch = document.querySelector("#view-switch");
const viewHeading = document.querySelector("#view-heading");
const watchedView = document.querySelector("#watched-view");
const watchlistView = document.querySelector("#watchlist-view");
const watchlist = document.querySelector("#watchlist");
const watchlistFilmTemplate = document.querySelector("#watchlist-film-template");
const form = document.querySelector("#film-form");
const titleInput = document.querySelector("#title");
const formError = document.querySelector("#form-error");
const filmList = document.querySelector("#film-list");
const emptyList = document.querySelector("#empty-list");
const filmTemplate = document.querySelector("#film-template");
const ratingStars = document.querySelector("#rating-stars");
const starTemplate = document.querySelector("#star-template");
const clearRating = document.querySelector("#clear-rating");
const maxRating = 10;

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
  entry.querySelector(".film-details").textContent = film.genre;
  const rating = film.rating.toLocaleString("ru-RU", { minimumFractionDigits: 1 });
  entry.querySelector(".film-rating").textContent = `Кинопоиск ${rating}`;
  return entry;
}

watchlist.replaceChildren(...kinopoiskTop100.map(createWatchlistEntry));

for (let score = 1; score <= maxRating; score++) {
  const star = starTemplate.content.firstElementChild.cloneNode(true);
  const input = star.querySelector("input");
  input.value = score;
  input.setAttribute("aria-label", `${score} из ${maxRating}`);
  star.style.setProperty("--star-size", `${14 + score * 2}px`);
  star.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") showRating(score);
  });
  star.addEventListener("pointerleave", () => showRating());
  ratingStars.append(star);
}

function showRating(score = Number(form.elements.rating.value)) {
  Array.from(ratingStars.children).forEach((star, index) => {
    star.lastElementChild.textContent = index < score ? "★" : "☆";
  });
}

ratingStars.addEventListener("change", () => showRating());
clearRating.addEventListener("click", () => {
  const selected = ratingStars.querySelector(":checked");
  if (selected) selected.checked = false;
  showRating();
});

function readFilms() {
  const films = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
  // Records from the first version had no IDs. The next save persists these IDs.
  return films.map((film, index) => ({ ...film, id: film.id ?? `legacy-${index}` }));
}

function saveFilms(films) {
  localStorage.setItem(storageKey, JSON.stringify(films));
}

function changeFilm(id, comment, error) {
  error.textContent = "";
  try {
    const films = readFilms();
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
    saveFilms(films);
    return true;
  } catch {
    error.textContent = "Не удалось сохранить изменения в браузере.";
    return false;
  }
}

function createFilmEntry(film) {
  const entry = filmTemplate.content.firstElementChild.cloneNode(true);
  entry.querySelector(".film-title").textContent = film.title;
  entry.querySelector(".film-category").textContent = film.category;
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

function localDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

titleInput.addEventListener("input", () => titleInput.setCustomValidity(""));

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
    saveFilms([film, ...readFilms()]);
  } catch {
    formError.textContent = "Не удалось сохранить фильм в браузере.";
    return;
  }

  filmList.prepend(createFilmEntry(film));
  emptyList.hidden = true;
  form.reset();
  showRating();
  titleInput.focus();
});

try {
  showFilms(readFilms());
} catch {
  emptyList.hidden = true;
  formError.textContent = "Не удалось загрузить список фильмов.";
}
