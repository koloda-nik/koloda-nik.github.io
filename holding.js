const watch = document.querySelector("#watch");
const viewer = document.querySelector(".viewer");
const slides = document.querySelector(".slides");
const template = document.querySelector("#portfolio-slides");
const contacts = document.querySelector(".contacts");
const previous = viewer.querySelector(".viewer-previous");
const next = viewer.querySelector(".viewer-next");
const slidePosition = viewer.querySelector(".slide-position");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let activeIndex = 0;
let scrollTimer;
let pointerDownOutside = false;

function markSlide(index) {
  activeIndex = index;
  for (const [position, slide] of Array.from(slides.children).entries()) {
    slide.inert = position !== index;
  }
  previous.setAttribute("aria-disabled", String(index === 0));
  next.setAttribute("aria-disabled", String(index === slides.childElementCount - 1));
  const positionLabel = `${index + 1} / ${slides.childElementCount}`;
  if (slidePosition.textContent !== positionLabel) slidePosition.textContent = positionLabel;
}

function showSlide(index, smooth = true) {
  if (index < 0 || index >= slides.childElementCount || viewer.hasAttribute("data-closing")) return;
  window.clearTimeout(scrollTimer);
  markSlide(index);
  slides.scrollTo({
    left: index * slides.clientWidth,
    behavior: smooth && !reducedMotion.matches ? "smooth" : "instant",
  });
}

function resizeSlides() {
  if (viewer.open) showSlide(activeIndex, false);
}

function syncSlidePosition() {
  if (!viewer.open || !slides.clientWidth) return;
  const last = slides.childElementCount - 1;
  markSlide(Math.min(last, Math.max(0, Math.round(slides.scrollLeft / slides.clientWidth))));
}

function closeViewer() {
  if (!viewer.open || viewer.hasAttribute("data-closing")) return;
  viewer.style.setProperty("--viewer-exit-start", getComputedStyle(viewer).transform);
  viewer.setAttribute("data-closing", "");
  window.clearTimeout(scrollTimer);
  const transition = viewer.getAnimations().find((animation) => animation.animationName === "viewer-out");
  if (transition) {
    transition.finished.then(() => viewer.close(), () => viewer.close());
  } else {
    viewer.close();
  }
}

function isOutsideViewer(event) {
  const box = viewer.getBoundingClientRect();
  return event.clientX < box.left || event.clientX >= box.right ||
    event.clientY < box.top || event.clientY >= box.bottom;
}

watch.addEventListener("click", (event) => {
  if (typeof viewer.showModal !== "function" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (!slides.firstElementChild) slides.append(template.content.cloneNode(true));
  viewer.showModal();
  showSlide(activeIndex, false);
  slides.focus({ preventScroll: true });
});

previous.addEventListener("click", () => showSlide(activeIndex - 1));
next.addEventListener("click", () => showSlide(activeIndex + 1));
slides.addEventListener("scroll", () => {
  window.clearTimeout(scrollTimer);
  scrollTimer = window.setTimeout(syncSlidePosition, 100);
}, { passive: true });
new ResizeObserver(resizeSlides).observe(slides);

viewer.querySelector(".viewer-close").addEventListener("click", closeViewer);
viewer.addEventListener("pointerdown", (event) => {
  pointerDownOutside = event.target === viewer && isOutsideViewer(event);
});
viewer.addEventListener("click", (event) => {
  if (pointerDownOutside && event.target === viewer && isOutsideViewer(event)) closeViewer();
  pointerDownOutside = false;
});
viewer.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeViewer();
});
viewer.addEventListener("close", () => {
  viewer.removeAttribute("data-closing");
  viewer.style.removeProperty("--viewer-exit-start");
  pointerDownOutside = false;
  watch.focus({ preventScroll: true });
});
viewer.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showSlide(activeIndex + (event.key === "ArrowLeft" ? -1 : 1));
  }
});

document.addEventListener("click", (event) => {
  if (contacts.open && !contacts.contains(event.target)) contacts.open = false;
});
contacts.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && contacts.open) {
    contacts.open = false;
    contacts.querySelector("summary").focus();
  }
});
