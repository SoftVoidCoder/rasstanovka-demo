"use strict";

// shortcut: demonstration dates for the prototype, replace with the centre's calendar when it is connected.
const events = [
  { date: "2026-12-05", time: "15:00", format: "group", title: "Расстановочная группа", description: "Групповая встреча с ведущим. Форматы участия: клиент, заместитель или наблюдатель." },
  { date: "2026-12-10", time: "19:00", format: "lecture", title: "Введение в системные расстановки", description: "Открытая лекция о формате встреч и роли участников." },
  { date: "2026-12-13", time: "12:00", format: "workshop", title: "Практическая мастерская", description: "Разбор примеров и упражнения в группе." },
  { date: "2026-12-19", time: "14:00", format: "peer", title: "Интервизионная группа", description: "Встреча для практикующих. Обсуждение случаев и обмен опытом." },
];

function isoDate(year, month, day) {
  return [year, String(month + 1).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
}

function longDate(iso) {
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
}

const calendar = document.querySelector(".calendar");
if (calendar) {
  const availableDates = new Set(events.map(event => event.date));
  const monthLabel = calendar.querySelector("[data-month]");
  const days = calendar.querySelector("[data-days]");
  const note = calendar.querySelector(".calendar-note");
  const currentMonth = new Date(`${events[0].date}T12:00:00`);
  currentMonth.setDate(1);
  const monthFormat = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" });

  function renderMonth() {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const offset = (currentMonth.getDay() + 6) % 7;
    const count = new Date(year, month + 1, 0).getDate();
    const cells = document.createDocumentFragment();
    monthLabel.textContent = monthFormat.format(currentMonth).replace(/\sг\.$/, "");
    for (let index = 0; index < offset; index++) {
      const blank = document.createElement("span");
      blank.setAttribute("aria-hidden", "true");
      cells.append(blank);
    }
    let hasMarkedDate = false;
    for (let day = 1; day <= count; day++) {
      const date = isoDate(year, month, day);
      const hasEvents = availableDates.has(date);
      const cell = document.createElement(hasEvents ? "a" : "span");
      cell.textContent = day;
      if (hasEvents) {
        hasMarkedDate = true;
        cell.href = `events.html?date=${date}`;
        cell.setAttribute("aria-label", `События на ${longDate(date)}`);
      }
      cells.append(cell);
    }
    days.replaceChildren(cells);
    note.querySelector("i").hidden = !hasMarkedDate;
    note.querySelector("span").textContent = hasMarkedDate ? "Демонстрационные даты" : "В этом месяце нет демонстрационных событий.";
  }

  calendar.querySelectorAll("[data-month-step]").forEach(button => {
    button.addEventListener("click", () => {
      currentMonth.setMonth(currentMonth.getMonth() + Number(button.dataset.monthStep));
      renderMonth();
    });
  });
  renderMonth();
}

const eventList = document.querySelector("#event-list");
if (eventList) {
  const filters = new URLSearchParams(location.search);
  const requestedDate = filters.get("date");
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate || "") &&
    Number.isFinite(Date.parse(requestedDate)) &&
    new Date(requestedDate).toISOString().slice(0, 10) === requestedDate;
  const formatLabels = { group: "Расстановки", workshop: "Семинары и мастерские", lecture: "Лекции и группы практики", peer: "Интервизии и супервизии" };
  const requestedFormat = filters.get("format");
  const validFormat = Object.hasOwn(formatLabels, requestedFormat);
  const results = events.filter(event =>
    (!validDate || event.date === requestedDate) && (!validFormat || event.format === requestedFormat)
  );
  if (validDate || validFormat) {
    document.querySelector("#event-heading").textContent = validDate ? longDate(requestedDate) : formatLabels[requestedFormat];
    document.querySelector("#event-reset").hidden = false;
  }
  for (const event of results) {
    const row = document.createElement("article");
    row.className = "event-row";
    const date = document.createElement("time");
    date.dateTime = `${event.date}T${event.time}+03:00`;
    date.textContent = `${longDate(event.date)} · ${event.time}`;
    const content = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = event.title;
    const description = document.createElement("p");
    description.textContent = event.description;
    content.append(title, description);
    row.append(date, content);
    eventList.append(row);
  }
  if (!results.length) {
    const empty = document.createElement("p");
    empty.className = "empty-events";
    empty.textContent = "На эту дату в демонстрационной афише встреч нет.";
    eventList.append(empty);
  }
}

const gallery = document.querySelector(".gallery-dialog");
if (gallery) {
  const collections = {
    r21: [
      ["r21", "Зал R21, вид от входа"],
      ["r21-light", "Зал R21, вид на окна"],
      ["r21-group", "Зал R21, встреча в кругу"],
      ["r21-screen", "Зал R21, показ с проектором"],
    ],
    rt: [
      ["rt", "Зал РТ, общий вид"],
      ["rt-yoga", "Зал РТ, групповое занятие на ковриках"],
      ["rt-exercise", "Зал РТ, телесная практика"],
      ["rt-group", "Зал РТ, работа в группе"],
      ["rt-class", "Зал РТ, занятие с ведущим"],
    ],
  };
  const photo = gallery.querySelector("img");
  const caption = gallery.querySelector("figcaption");
  let collection;
  let index;

  function movePhoto(step) {
    index = (index + step + collection.length) % collection.length;
    const [name, description] = collection[index];
    photo.src = `assets/${name}.webp`;
    photo.alt = description;
    caption.textContent = `${description} · ${index + 1} из ${collection.length}`;
  }
  document.querySelectorAll("[data-gallery]").forEach(button => {
    button.addEventListener("click", () => {
      collection = collections[button.dataset.gallery];
      index = Number(button.dataset.photo || 0);
      movePhoto(0);
      gallery.showModal();
    });
  });
  gallery.querySelectorAll("[data-gallery-step]").forEach(button => {
    button.addEventListener("click", () => movePhoto(Number(button.dataset.galleryStep)));
  });
  gallery.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      movePhoto(event.key === "ArrowRight" ? 1 : -1);
    }
  });
}

const contactWidget = document.querySelector(".contact-widget");
if (contactWidget) {
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && contactWidget.open) {
      contactWidget.open = false;
      contactWidget.querySelector("summary").focus();
    }
  });
  document.addEventListener("click", event => {
    if (contactWidget.open && !contactWidget.contains(event.target)) {
      contactWidget.open = false;
    }
  });
}
