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

const field = document.querySelector(".field");
if (field) {
  const canvas = field.querySelector("canvas");
  const context = canvas.getContext("2d");
  const toggle = field.querySelector(".motion");
  if (context) {
    animateField(field, canvas, context, toggle);
    toggle.hidden = false;
  }
}

function animateField(field, canvas, context, toggle) {
  const palette = getComputedStyle(field);
  const dark = palette.getPropertyValue("--forest").trim();
  const light = palette.getPropertyValue("--sage").trim();
  const anchors = [
    [.19, .45, 4], [.32, .24, 5], [.52, .17, 7], [.72, .27, 4], [.81, .47, 6],
    [.7, .64, 4], [.48, .73, 6], [.28, .67, 4], [.44, .44, 9], [.63, .49, 5],
    [.37, .54, 3],
  ];
  const edges = [[0,1],[0,7],[0,8],[0,10],[1,2],[1,8],[1,10],[2,3],[2,8],[2,9],[3,4],[3,8],[3,9],[4,5],[4,9],[5,6],[5,9],[6,7],[6,8],[6,9],[6,10],[7,10],[8,9],[8,10],[9,10]];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reducedMotion.matches;
  let inView = true;
  let pointer = null;
  let width = 0;
  let height = 0;
  let backdrop;
  let animation = 0;
  let time = 0;
  let lastFrame;

  function draw() {
    if (!backdrop) return;
    context.drawImage(backdrop, 0, 0, width, height);
    const points = anchors.map(([x, y, radius], index) => {
      const px = x * width + Math.sin(time * .82 + index * 2.4) * width * .014;
      const py = y * height + Math.cos(time * .7 + index * 1.8) * height * .013;
      const distance = pointer ? Math.hypot(pointer.x - px, pointer.y - py) : Infinity;
      const influence = Math.max(0, 1 - distance / (width * .53)) * .34;
      return [
        pointer ? px + (pointer.x - px) * influence : px,
        pointer ? py + (pointer.y - py) * influence : py,
        radius * Math.min(1, width / 445),
      ];
    });

    for (const [from, to] of edges) {
      context.beginPath();
      context.moveTo(points[from][0], points[from][1]);
      context.lineTo(points[to][0], points[to][1]);
      context.strokeStyle = from === 8 || to === 8 ? light + "85" : light + "45";
      context.lineWidth = 1;
      context.stroke();
    }
    points.forEach(([x, y, radius], index) => {
      context.beginPath();
      context.arc(x, y, radius + 6, 0, Math.PI * 2);
      context.fillStyle = index === 8 ? light + "40" : light + "28";
      context.fill();
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = index === 8 ? light : light + (index % 2 === 0 ? "de" : "b5");
      context.fill();
    });
  }

  function tick(now) {
    if (lastFrame !== undefined) time += Math.min(now - lastFrame, 50) / 1000;
    lastFrame = now;
    draw();
    animation = requestAnimationFrame(tick);
  }

  function syncMotion() {
    cancelAnimationFrame(animation);
    lastFrame = undefined;
    if (paused) pointer = null;
    const label = paused ? "Включить анимацию" : "Остановить анимацию";
    toggle.dataset.paused = String(paused);
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    draw();
    if (!paused && inView && !document.hidden) animation = requestAnimationFrame(tick);
  }

  new ResizeObserver(([entry]) => {
    ({ width, height } = entry.contentRect);
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    backdrop = document.createElement("canvas");
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    const background = backdrop.getContext("2d");
    background.scale(ratio, ratio);
    const wash = background.createRadialGradient(width * .46, height * .43, 0, width * .46, height * .43, width * .7);
    background.fillStyle = dark;
    background.fillRect(0, 0, width, height);
    wash.addColorStop(0, light + "30");
    wash.addColorStop(1, light + "00");
    background.fillStyle = wash;
    background.fillRect(0, 0, width, height);
    background.fillStyle = light + "24";
    for (let x = 20; x < width; x += 17) {
      for (let y = 16; y < height; y += 17) background.fillRect(x, y, 1, 1);
    }
    for (const ring of [.14, .22, .30, .38, .46]) {
      background.beginPath();
      background.ellipse(width * .49, height * .45, width * ring, height * ring * .88, 0, 0, Math.PI * 2);
      background.strokeStyle = light + "33";
      background.lineWidth = 1;
      background.stroke();
    }
    draw();
  }).observe(canvas);

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
  }).observe(field);

  field.addEventListener("pointermove", event => {
    if (paused) return;
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  });
  field.addEventListener("pointerleave", () => { pointer = null; });
  toggle.addEventListener("click", () => { paused = !paused; syncMotion(); });
  reducedMotion.addEventListener("change", event => { paused = event.matches; syncMotion(); });
  document.addEventListener("visibilitychange", syncMotion);
  syncMotion();
}
