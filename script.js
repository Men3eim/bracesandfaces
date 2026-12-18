// Clinic contact settings. Add the WhatsApp number (international format, digits only,
// e.g. "201001234567") to send booking requests straight to WhatsApp.
// While it is empty, the request is copied and the visitor is sent to Instagram Direct.
const CLINIC = {
  whatsapp: "",
  instagram: "braces.and.faces",
};

const root = document.documentElement;
root.classList.replace("no-js", "js");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Header */
const header = document.querySelector("[data-header]");
const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Mobile menu */
const nav = document.querySelector("[data-nav]");
const menuToggle = document.querySelector("[data-menu-toggle]");

const setMenu = (open) => {
  nav?.classList.toggle("is-open", open);
  menuToggle?.setAttribute("aria-expanded", String(open));
  if (menuToggle) menuToggle.textContent = open ? "Close" : "Menu";
};

menuToggle?.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

/* Scroll reveal */
const revealNodes = document.querySelectorAll("[data-reveal]");
if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealNodes.forEach((node) => node.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  revealNodes.forEach((node) => observer.observe(node));
}

/* ---------- Motion ---------- */

// Wrap each word of an element in spans so it can be animated on its own.
// Text inside <em> keeps its italic styling; inline photos count as one word.
const splitWords = (root, wrap) => {
  let index = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.append(document.createTextNode(part));
          } else {
            frag.append(wrap(document.createTextNode(part), index++));
          }
        });
        child.replaceWith(frag);
      } else if (child.classList?.contains("inline-pic")) {
        child.classList.add("hw");
        child.style.setProperty("--i", index++);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };
  walk(root);
  return index;
};

const riseWrap = (text, i) => {
  const outer = document.createElement("span");
  const inner = document.createElement("span");
  outer.className = "w";
  inner.className = "wi";
  inner.style.setProperty("--i", i);
  inner.append(text);
  outer.append(inner);
  return outer;
};

const litWrap = (text) => {
  const span = document.createElement("span");
  span.className = "hw";
  span.append(text);
  return span;
};

const watch = (nodes, onIn, margin = "0px 0px -12% 0px") => {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        onIn(entry.target);
        io.unobserve(entry.target);
      });
    },
    { rootMargin: margin },
  );
  nodes.forEach((node) => io.observe(node));
};

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  // Headings rise word by word
  const headings = document.querySelectorAll("h1, h2:not(.statement-text), .cta-band h2");
  headings.forEach((heading) => splitWords(heading, riseWrap));
  const heroTitle = document.querySelector(".hero h1, .page-hero h1");
  requestAnimationFrame(() => heroTitle?.classList.add("is-in"));
  watch([...headings].filter((h) => h !== heroTitle), (h) => h.classList.add("is-in"));

  // Statements fill in word by word as they scroll through the screen
  const statements = [...document.querySelectorAll(".statement-text, .doctor-statement")].map((el) => {
    splitWords(el, litWrap);
    return { el, words: [...el.querySelectorAll(".hw")] };
  });
  const paint = () => {
    const vh = window.innerHeight;
    statements.forEach(({ el, words }) => {
      const box = el.getBoundingClientRect();
      const start = vh * 0.88;
      const end = vh * 0.35;
      const progress = Math.min(1, Math.max(0, (start - box.top) / (start - end + box.height * 0.6)));
      const lit = Math.round(progress * words.length);
      words.forEach((word, i) => word.classList.toggle("lit", i < lit));
    });
  };
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        paint();
        ticking = false;
      });
    },
    { passive: true },
  );
  window.addEventListener("resize", paint, { passive: true });
  paint();

  // Photos unveil as they come into view
  const photos = document.querySelectorAll(
    ".split-media, .doctor-portrait, .page-hero-figure, .gallery figure, .contact-photo",
  );
  photos.forEach((figure) => figure.classList.add("img-reveal"));
  watch(photos, (figure) => figure.classList.add("is-in"), "0px 0px -8% 0px");
}

// Treatment cards arrive one after another
document.querySelectorAll(".tgrid .tcard").forEach((card, i) => card.style.setProperty("--i", i % 6));

/* Treatment cards: open on hover with a mouse, on tap or Enter otherwise; one open at a time */
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const setCard = (card, open) => {
  const toggle = card.querySelector(".tcard-toggle");
  card.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.querySelector("[aria-hidden]").textContent = open ? "( − )" : "( + )";
  card.querySelector(".tcard-detail").hidden = !open;
};

const openOnly = (card) => {
  card.parentElement.querySelectorAll("[data-tcard].is-open").forEach((other) => {
    if (other !== card) setCard(other, false);
  });
  setCard(card, true);
};

document.querySelectorAll("[data-tcard]").forEach((card) => {
  if (canHover) {
    card.addEventListener("mouseenter", () => openOnly(card));
    card.addEventListener("mouseleave", () => setCard(card, false));
  }

  card.querySelector(".tcard-toggle").addEventListener("click", (event) => {
    // With a mouse the card is already open from hovering; a click should not close it.
    // event.detail is 0 for keyboard activation, which still toggles.
    if (canHover && event.detail > 0) {
      openOnly(card);
      return;
    }
    if (card.classList.contains("is-open")) setCard(card, false);
    else openOnly(card);
  });
});

/* Booking form */
const form = document.querySelector("[data-booking-form]");
const note = document.querySelector("[data-form-note]");

const showNote = (text, type) => {
  note.textContent = text;
  note.className = type ? `form-note is-${type}` : "form-note";
};

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  let valid = true;

  ["name", "phone", "interest"].forEach((field) => {
    const input = form.elements[field];
    const ok = String(data.get(field) || "").trim().length > 0;
    input.setAttribute("aria-invalid", String(!ok));
    if (!ok) valid = false;
  });

  if (!valid) {
    showNote("Add your name, phone number and treatment to send the request.", "error");
    form.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }

  const lines = [
    "Hello Braces & Faces, I'd like to book a consultation.",
    `Name: ${data.get("name")}`,
    `Phone: ${data.get("phone")}`,
    `Treatment: ${data.get("interest")}`,
  ];
  const message = String(data.get("message") || "").trim();
  if (message) lines.push(`Message: ${message}`);
  const text = lines.join("\n");

  if (CLINIC.whatsapp) {
    showNote("Opening WhatsApp with your request…", "success");
    window.open(`https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    /* clipboard unavailable; the visitor can still type in the chat */
  }
  showNote("Request copied. Paste it into our Instagram chat to send it.", "success");
  window.open(`https://ig.me/m/${CLINIC.instagram}`, "_blank", "noopener");
});

form?.querySelectorAll("input, select").forEach((input) => {
  input.addEventListener("input", () => input.removeAttribute("aria-invalid"));
});

document.querySelectorAll("[data-year]").forEach((node) => {
  node.textContent = new Date().getFullYear();
});
