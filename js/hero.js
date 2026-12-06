// Home page hero: background picture slideshow (index.html)
// Add or remove slides in the HTML (.hero-slide). This script handles the rest.
(function () {
  var slides = document.querySelectorAll(".hero-slide");
  var dotsBox = document.getElementById("hero-dots");
  if (!slides.length || !dotsBox) return;

  var INTERVAL = 5000; // milliseconds per picture
  var current = 0, timer = null, dots = [];

  function show(n) {
    current = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle("active", i === current); });
    dots.forEach(function (d, i) {
      d.classList.toggle("on", i === current);
      d.setAttribute("aria-selected", String(i === current));
    });
  }

  function start() {
    stop();
    if (slides.length < 2) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer = setInterval(function () { show(current + 1); }, INTERVAL);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }

  // one dot per slide
  slides.forEach(function (s, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", "Show picture " + (i + 1));
    b.addEventListener("click", function () { show(i); start(); });
    dotsBox.appendChild(b);
    dots.push(b);
  });
  if (slides.length < 2) dotsBox.hidden = true;

  show(0);
  start();
})();