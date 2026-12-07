"use strict";

const storageKey = "filmoteka.films";
const form = document.querySelector("#film-form");
const titleInput = document.querySelector("#title");
const formError = document.querySelector("#form-error");
const filmList = document.querySelector("#film-list");
const emptyList = document.querySelector("#empty-list");
const filmTemplate = document.querySelector("#film-template");

function readFilms() {
  return JSON.parse(localStorage.getItem(storageKey) ?? "[]");
}

function showFilm(film) {
  const entry = filmTemplate.content.cloneNode(true);
  entry.querySelector(".film-title").textContent = film.title;
  entry.querySelector(".film-category").textContent = film.category;
  entry.querySelector(".film-rating").textContent =
    film.rating === null ? "Не оценено" : `${film.rating} / 10 ★`;

  const date = entry.querySelector(".film-date");
  date.dateTime = film.dateAdded;
  date.textContent = film.dateAdded.split("-").reverse().join(".");
  date.setAttribute("aria-label", `Добавлено ${date.textContent}`);

  const comment = entry.querySelector(".film-comment");
  comment.textContent = film.comment;
  comment.hidden = !film.comment;
  filmList.append(entry);
}

function showFilms(films) {
  filmList.replaceChildren();
  films.forEach(showFilm);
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
    title: title[0].toLocaleUpperCase("ru") + title.slice(1),
    category: fields.get("category"),
    rating: rating ? Number(rating) : null,
    dateAdded: localDate(),
    comment: fields.get("comment").trim(),
  };

  let films;
  try {
    films = [film, ...readFilms()];
    localStorage.setItem(storageKey, JSON.stringify(films));
  } catch {
    formError.textContent = "Не удалось сохранить фильм в браузере.";
    return;
  }

  showFilms(films);
  form.reset();
  titleInput.focus();
});

try {
  showFilms(readFilms());
} catch {
  emptyList.hidden = true;
  formError.textContent = "Не удалось загрузить список фильмов.";
}
