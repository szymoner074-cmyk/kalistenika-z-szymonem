/* ==========================================================
   KONFIGURACJA – tu podmieniasz dane strony
   ========================================================== */
const CONFIG = {
  // 1) Imię trenera w narzędniku („Kalistenika z …”) – pojawi się w logo, tytule karty i stopce.
  name: "Szymonem",

  // 2) Bezpośredni kontakt (pokazany w sekcji „Kontakt”).
  //    Przykłady: "mailto:jan@przyklad.pl", "tel:+48600100200",
  //    "https://instagram.com/twoj_profil". Pusty = link ukryty.
  //    Jeśli podasz mailto:, podgląd zgłoszenia dostanie przycisk „Wyślij e-mailem”.
  contactLink: "",
  contactLabel: "Napisz do mnie",

  // 3) Własne nagrania. Wrzuć pliki np. do folderu „nagrania/”
  //    i wpisz ścieżki. Pusty src = karta typograficzna z opisem.
  //    poster (opcjonalnie) – kadr pokazywany przed odtworzeniem.
  videos: {
    handstand:  { src: "", poster: "" }, // np. "nagrania/press-to-handstand.mp4"
    muscleup:   { src: "", poster: "" }, // np. "nagrania/muscle-up.mp4"
    frontlever: { src: "", poster: "" }  // np. "nagrania/straddle-front-lever.mp4"
  },

  // 4) Szczegóły – sekcja „Gdzie i za ile” pojawi się dopiero,
  //    gdy uzupełnisz przynajmniej jedną z tych pozycji.
  details: {
    location: "", // np. "Park Jordana, Kraków – drążki przy wejściu od ul. Reymonta"
    prices: [],   // np. [{ label: "Pierwsze spotkanie", price: "120 zł" }, { label: "Pakiet 4 treningów", price: "440 zł" }]
    online: null  // true = treningi online dostępne, false = tylko na miejscu, null = nie pokazuj
  }
};

/* ========================================================== */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- Imię i rok ---------- */
function applyName() {
  const name = CONFIG.name.trim() || "[IMIĘ]";
  $$("[data-name]").forEach((el) => { el.textContent = name; });
  document.title = document.title.replace(/Kalistenika z \S+/, `Kalistenika z ${name}`);
  const year = $("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
}

/* ---------- Nagrania albo karty typograficzne ---------- */
function applyVideos() {
  $$(".skill-card").forEach((card) => {
    const key = card.dataset.skill;
    const video = CONFIG.videos[key];
    const slot = $("[data-media]", card);
    if (!video || !video.src) {
      card.classList.add("is-typo");
      return;
    }
    const title = $("h3", card).textContent;
    const el = document.createElement("video");
    el.src = video.src;
    if (video.poster) el.poster = video.poster;
    el.controls = true;
    el.muted = true;
    el.playsInline = true;
    el.loop = true;
    el.preload = "metadata";
    el.setAttribute("aria-label", `Nagranie: ${title}`);
    // Jeśli plik się nie wczyta, wracamy do karty typograficznej.
    el.addEventListener("error", () => {
      slot.replaceChildren();
      card.classList.add("is-typo");
    });
    slot.replaceChildren(el);
    card.classList.remove("is-typo");
  });
}

/* ---------- Szczegóły: lokalizacja, ceny, online ---------- */
function applyDetails() {
  const section = $("#szczegoly");
  const box = $("[data-details]");
  if (!section || !box) return;
  const { location, prices, online } = CONFIG.details;
  const cards = [];

  const card = (title, content) => {
    const art = document.createElement("article");
    art.className = "detail-card";
    const h = document.createElement("h3");
    h.textContent = title;
    art.append(h, content);
    return art;
  };

  if (location && location.trim()) {
    const p = document.createElement("p");
    p.textContent = location.trim();
    cards.push(card("Lokalizacja", p));
  }
  if (Array.isArray(prices) && prices.length) {
    const ul = document.createElement("ul");
    prices.forEach(({ label, price }) => {
      const li = document.createElement("li");
      const s = document.createElement("span");
      s.textContent = label;
      const b = document.createElement("strong");
      b.textContent = price;
      li.append(s, b);
      ul.append(li);
    });
    cards.push(card("Ceny", ul));
  }
  if (online === true || online === false) {
    const p = document.createElement("p");
    p.textContent = online
      ? "Prowadzę też treningi online – z analizą nagrań i planem do samodzielnej pracy."
      : "Treningi odbywają się wyłącznie na miejscu.";
    cards.push(card("Treningi online", p));
  }

  if (cards.length) {
    box.replaceChildren(...cards);
    section.hidden = false;
  }
}

/* ---------- Bezpośredni link kontaktowy ---------- */
function applyContact() {
  const href = CONFIG.contactLink.trim();
  const link = $("[data-contact-link]");
  if (!href || !link) return;
  link.href = href;
  link.textContent = CONFIG.contactLabel || "Napisz do mnie";
  if (/^https?:/i.test(href)) {
    link.target = "_blank";
    link.rel = "noopener";
  }
  $("[data-contact-direct]").hidden = false;
}

/* ---------- Menu mobilne ---------- */
// Otwieranie i zamykanie robi sam <details> (działa bez JS).
// Skrypt tylko dokłada: zamknięcie po wyborze pozycji, Escape i kliknięcie poza menu.
function initMenu() {
  const menu = $(".nav-mobile");
  if (!menu) return;
  const summary = $("summary", menu);
  const close = () => { menu.open = false; };

  $$("a", menu).forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.open) {
      close();
      summary.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (menu.open && !menu.contains(e.target)) close();
  });
  window.matchMedia("(min-width: 821px)").addEventListener("change", (e) => { if (e.matches) close(); });
}

/* ---------- Wybór ścieżki z oferty ---------- */
function initOfferButtons() {
  $$("[data-choose]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const radio = $(`input[name="path"][value="${btn.dataset.choose}"]`);
      showForm();
      radio.checked = true;
      clearError("path");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      $("#kontakt").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      $("#f-name").focus({ preventScroll: true });
    });
  });
}

/* ---------- Formularz ---------- */
const LABELS = {
  level: {
    start: "Zaczynam od zera",
    basic: "Robię pierwsze pompki i podciągnięcia",
    mid: "Mam solidne podstawy",
    adv: "Trenuję elementy zaawansowane"
  },
  path: {
    podstawy: "Zaczynam od podstaw",
    element: "Pracuję nad konkretnym elementem"
  }
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s()-]{9,20}$/;

function validate(data) {
  const errors = {};
  const name = data.get("name").trim();
  const contact = data.get("contact").trim();
  const goal = data.get("goal").trim();

  if (!name) errors.name = "Podaj imię.";
  else if (name.length < 2) errors.name = "Imię jest za krótkie.";

  if (!contact) errors.contact = "Podaj e-mail lub numer telefonu.";
  else if (!EMAIL_RE.test(contact) && !(PHONE_RE.test(contact) && contact.replace(/\D/g, "").length >= 9)) {
    errors.contact = "To nie wygląda na poprawny e-mail ani numer telefonu.";
  }

  if (!data.get("level")) errors.level = "Wybierz swój obecny poziom.";
  if (!data.get("path")) errors.path = "Zaznacz, czego szukasz.";

  if (!goal) errors.goal = "Opisz krótko swój cel treningowy.";
  else if (goal.length < 10) errors.goal = "Napisz trochę więcej – minimum 10 znaków.";

  if (!data.get("consent")) errors.consent = "Zaznacz zgodę na kontakt w sprawie zgłoszenia.";
  return errors;
}

function fieldEls(key) {
  return key === "path" ? $$('input[name="path"]') : [$(`[name="${key}"]`)];
}
function setError(key, msg) {
  $(`#e-${key}`).textContent = msg;
  fieldEls(key).forEach((el) => el.setAttribute("aria-invalid", "true"));
}
function clearError(key) {
  $(`#e-${key}`).textContent = "";
  fieldEls(key).forEach((el) => el.removeAttribute("aria-invalid"));
}

function buildSummary(data) {
  return [
    ["Imię", data.get("name").trim()],
    ["Kontakt", data.get("contact").trim()],
    ["Poziom", LABELS.level[data.get("level")]],
    ["Ścieżka", LABELS.path[data.get("path")]],
    ["Cel", data.get("goal").trim()]
  ];
}

function showForm() {
  $("#lead-form").hidden = false;
  $("#preview").hidden = true;
}

function initForm() {
  const form = $("#lead-form");
  if (!form) return; // formularz jest tylko na stronie głównej
  const preview = $("#preview");
  const goal = $("#f-goal");
  const counter = $("[data-counter]");
  const status = $(".form-status", form);
  const copyStatus = $("[data-copy-status]");
  const mailBtn = $("[data-mail]");
  let summaryText = "";

  goal.addEventListener("input", () => { counter.textContent = goal.value.length; });

  // Po poprawieniu pola błąd znika od razu.
  form.addEventListener("input", (e) => {
    const key = e.target.name;
    if (!key || !$(`#e-${key}`)?.textContent) return;
    const errors = validate(new FormData(form));
    if (!errors[key]) clearError(key);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const errors = validate(data);
    ["name", "contact", "level", "path", "goal", "consent"].forEach((k) =>
      errors[k] ? setError(k, errors[k]) : clearError(k)
    );

    const keys = Object.keys(errors);
    if (keys.length) {
      const n = keys.length;
      status.textContent = n === 1
        ? "Popraw jedno pole zaznaczone na czerwono."
        : `Popraw ${n} ${n < 5 ? "pola zaznaczone" : "pól zaznaczonych"} na czerwono.`;
      fieldEls(keys[0])[0].focus();
      return;
    }
    status.textContent = "";

    const rows = buildSummary(data);
    const dl = $("[data-preview]");
    dl.replaceChildren();
    rows.forEach(([k, v]) => {
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      dd.textContent = v;
      dl.append(dt, dd);
    });
    summaryText = "Zgłoszenie na trening kalisteniki\n\n" + rows.map(([k, v]) => `${k}: ${v}`).join("\n");

    const href = CONFIG.contactLink.trim();
    if (/^mailto:/i.test(href)) {
      const address = href.replace(/^mailto:/i, "").split("?")[0];
      mailBtn.href = `mailto:${address}?subject=${encodeURIComponent("Zapytanie o trening")}&body=${encodeURIComponent(summaryText)}`;
      mailBtn.hidden = false;
    } else {
      mailBtn.hidden = true;
    }

    copyStatus.textContent = "";
    form.hidden = true;
    preview.hidden = false;
    preview.focus();
  });

  $("[data-edit]").addEventListener("click", () => {
    showForm();
    $("#f-name").focus();
  });

  $("[data-copy]").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      copyStatus.textContent = "Skopiowano treść zgłoszenia.";
    } catch {
      copyStatus.textContent = "Nie udało się skopiować automatycznie – zaznacz tekst powyżej i skopiuj ręcznie.";
    }
  });
}

/* ---------- Start ---------- */
applyName();
applyVideos();
applyDetails();
applyContact();
initMenu();
initOfferButtons();
initForm();
