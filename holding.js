const watch = document.querySelector("#watch");
const viewer = document.querySelector(".viewer");
const slides = document.querySelector(".slides");
const template = document.querySelector("#portfolio-slides");
const contacts = document.querySelector(".contacts");

watch.addEventListener("click", (event) => {
  if (typeof viewer.showModal !== "function" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (!slides.firstElementChild) slides.append(template.content.cloneNode(true));
  viewer.showModal();
  slides.focus({ preventScroll: true });
});

viewer.querySelector(".viewer-close").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener("close", () => watch.focus({ preventScroll: true }));

document.addEventListener("click", (event) => {
  if (contacts.open && !contacts.contains(event.target)) contacts.open = false;
});
contacts.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && contacts.open) {
    contacts.open = false;
    contacts.querySelector("summary").focus();
  }
});

