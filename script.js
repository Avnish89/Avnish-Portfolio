// Mobile navigation
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "×" : "☰";
}
menuToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && navLinks.classList.contains("open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

// Filter demo projects.
const filterButtons = document.querySelectorAll(".filter");
const projectCards = document.querySelectorAll(".project-card");
filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(item => {
      item.classList.toggle("active", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    });
    projectCards.forEach(card => {
      card.classList.toggle("is-hidden", filter !== "all" && card.dataset.category !== filter);
    });
  });
});

// Reveal only below-fold content; keep all sections available if JS is off.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("reveal-pending");
      entry.target.classList.add("reveal-ready");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -28px 0px", threshold: 0 });
  document.documentElement.classList.add("reveal-enabled");
  document.querySelectorAll("main .section > .section-wrap").forEach(item => {
    if (item.getBoundingClientRect().top > window.innerHeight) {
      item.classList.add("reveal-pending");
      observer.observe(item);
    }
  });
}

// Progress bar and current section, with updates batched to animation frames.
const progressBar = document.querySelector(".scroll-progress");
const sections = Array.from(document.querySelectorAll("main section"));
const navItems = document.querySelectorAll('.nav-links a[href^="#"]');
let scheduled = false;
function updateScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.transform = `scaleX(${max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0})`;
  const marker = document.querySelector(".site-header").offsetHeight + 80;
  const current = sections.filter(section => section.getBoundingClientRect().top <= marker).pop();
  navItems.forEach(link => {
    const active = !!current && link.hash === "#" + current.id;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  scheduled = false;
}
function requestScrollUpdate() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(updateScroll);
  }
}
window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", requestScrollUpdate);
window.addEventListener("load", requestScrollUpdate);
updateScroll();
