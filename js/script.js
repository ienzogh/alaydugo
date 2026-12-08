// Shared by every page: mobile menu, login state, Log Out confirmation, login gate and toast message.

// Toggle the mobile menu
var toggle = document.getElementById("menu-toggle");
if (toggle) {
  toggle.addEventListener("click", function () {
    document.getElementById("links").classList.toggle("open");
  });
}

// Logged-in state (kept in this browser only until there is a database)
function getUser() {
  try {
    return JSON.parse(localStorage.getItem("alaydugo_user"));
  } catch (e) {
    return null;
  }
}

var currentUser = getUser();

// Remember the last page visited (not the login page), so logging in can return there
if (!/auth\.html$/.test(window.location.pathname)) {
  try { sessionStorage.setItem("alaydugo_return", window.location.pathname.split("/").pop() || "index.html"); } catch (e) {}
}

// Admin accounts no longer exist: sign out any old admin login saved in this browser
if (currentUser && currentUser.role === "admin") {
  try { localStorage.removeItem("alaydugo_user"); } catch (e) {}
  currentUser = null;
}

// Nav: "Log In" becomes "Log Out" when someone is logged in
var loginLink = document.querySelector(".btn-login");
if (loginLink && currentUser) {
  loginLink.textContent = "Log Out";
  loginLink.setAttribute("href", "index.html");
  loginLink.addEventListener("click", function (e) {
    e.preventDefault();
    openLogoutConfirm();
  });
}

// Ask first before logging out
function openLogoutConfirm() {
  var box = document.getElementById("logout-modal");

  if (!box) {
    box = document.createElement("div");
    box.className = "modal";
    box.id = "logout-modal";
    box.innerHTML =
      '<div class="modal-box confirm-box">' +
        '<div class="modal-head"><h3>Log out</h3>' +
        '<button type="button" class="modal-x" aria-label="Close">\u00D7</button></div>' +
        '<p>Are you sure you want to log out?</p>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn modal-cancel">Cancel</button>' +
          '<button type="button" class="btn modal-send" id="logout-yes">Yes, log out</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(box);

    var close = function () { box.classList.remove("open"); };
    box.querySelector(".modal-x").addEventListener("click", close);
    box.querySelector(".modal-cancel").addEventListener("click", close);
    box.addEventListener("click", function (e) {
      if (e.target === box) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
    document.getElementById("logout-yes").addEventListener("click", function () {
      try { localStorage.removeItem("alaydugo_user"); localStorage.removeItem("alaydugo_elig"); localStorage.removeItem("alaydugo_camps"); localStorage.removeItem("alaydugo_search"); } catch (err) {}
      goTo("index.html");
    });
  }

  box.classList.add("open");
}

// Home page: hide the whole "Your Blood Can Save Someone's Life" banner once logged in
var ctaSection = document.getElementById("cta");
if (ctaSection && currentUser) {
  ctaSection.hidden = true;
}

// Pages that need a login: show the content instead of the "Log in to continue" card
var gateEl = document.getElementById("gate");
var protectedEl = document.getElementById("protected");
if (gateEl && protectedEl && currentUser) {
  gateEl.hidden = true;
  protectedEl.hidden = false;
}

// Small message at the bottom right
function showToast(message) {
  var t = document.createElement("div");
  t.className = "toast";
  t.textContent = message;
  document.body.appendChild(t);
  setTimeout(function () { t.classList.add("show"); }, 10);
  setTimeout(function () {
    t.classList.remove("show");
    setTimeout(function () { t.remove(); }, 300);
  }, 2600);
}

// Emergency SOS button (on every page) with hotlines
(function () {
  var HOTLINES = [
    { name: "National Emergency Hotline", number: "911" },
    { name: "Philippine Red Cross Hotline", number: "143" },
    { name: "Red Cross Cebu Blood Bank", number: "(032) 253-4611" },
    { name: "Vicente Sotto Memorial Medical Center", number: "(032) 253-9891" }
  ];

  var button = document.createElement("button");
  button.type = "button";
  button.className = "sos-btn";
  button.textContent = "SOS";
  button.setAttribute("aria-label", "Emergency SOS for urgent blood needs");

  var box = document.createElement("div");
  box.className = "modal";
  box.innerHTML =
    '<div class="modal-box confirm-box" role="dialog" aria-modal="true" aria-labelledby="sos-title">' +
      '<div class="modal-head"><h3 id="sos-title">Urgent blood needed?</h3>' +
      '<button type="button" class="modal-x" aria-label="Close">\u00D7</button></div>' +
      '<p>Tap a number to call. If a life is in danger, call 911 first.</p>' +
      '<div class="sos-list">' +
        HOTLINES.map(function (h) {
          return '<a href="#" data-name="' + h.name + '" data-number="' + h.number + '"><span>' + h.name + '</span><strong>' + h.number + '</strong></a>';
        }).join("") +
      '</div>' +
    '</div>';

  // Our own popup that replaces the browser's "Open this application?" prompt
  var pop = document.createElement("div");
  pop.className = "call-pop";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-labelledby", "call-pop-title");
  pop.innerHTML =
    '<h4 id="call-pop-title"></h4>' +
    '<p></p>' +
    '<div class="call-pop-actions">' +
      '<button type="button" class="call-pop-close">Close</button>' +
      '<button type="button" class="call-pop-copy">Copy number</button>' +
    '</div>';

  document.body.appendChild(button);
  document.body.appendChild(box);
  document.body.appendChild(pop);

  var popTitle = pop.querySelector("h4");
  var popText = pop.querySelector("p");
  var copyBtn = pop.querySelector(".call-pop-copy");
  var currentNumber = "";

  function openPop(name, number) {
    currentNumber = number;
    popTitle.textContent = "Call " + name;
    popText.textContent = "Please dial " + number + " on your phone.";
    copyBtn.textContent = "Copy number";
    pop.classList.add("show");
  }

  function closePop() { pop.classList.remove("show"); }

  function close() { box.classList.remove("open"); }
  button.addEventListener("click", function () { box.classList.add("open"); });
  box.querySelector(".modal-x").addEventListener("click", close);
  box.addEventListener("click", function (e) {
    if (e.target === box) close();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (pop.classList.contains("show")) closePop();
      else close();
    }
  });

  // Tapping a number shows our popup instead of opening an app
  box.querySelector(".sos-list").addEventListener("click", function (e) {
    var item = e.target.closest("a");
    if (!item) return;
    e.preventDefault();
    openPop(item.dataset.name, item.dataset.number);
  });

  pop.querySelector(".call-pop-close").addEventListener("click", closePop);

  copyBtn.addEventListener("click", function () {
    try {
      navigator.clipboard.writeText(currentNumber).then(function () {
        copyBtn.textContent = "Copied!";
      });
    } catch (err) {
      copyBtn.textContent = "Copy not supported";
    }
  });
})();

// ===== Page transitions: red progress line, sliding nav line, fades and scroll animations =====
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NAV_FLAG = "alaydugo_nav";       // set while leaving a page, so the next page continues the line
  var leaving = false;

  function store(key, value) { try { sessionStorage.setItem(key, value); } catch (e) {} }
  function read(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } }
  function drop(key) { try { sessionStorage.removeItem(key); } catch (e) {} }

  // ---- red progress line at the top ----
  var bar = null;
  if (!reduce) {
    bar = document.createElement("div");
    bar.id = "page-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
  }
  function setBar(width, ms, opacity) {
    if (!bar) return;
    bar.style.transition = ms ? "width " + ms + "ms ease-out, opacity .3s ease" : "none";
    bar.style.width = width;
    bar.style.opacity = opacity;
  }

  // When a page opens: continue from 80% if we came from another page, then finish and fade out
  if (bar) {
    var continued = read(NAV_FLAG) === "1";
    drop(NAV_FLAG);
    setBar(continued ? "80%" : "0%", 0, 1);
    void bar.offsetWidth;
    setBar("100%", continued ? 350 : 600, 1);
    setTimeout(function () {
      bar.style.transition = "opacity .3s ease";
      bar.style.opacity = 0;
    }, continued ? 420 : 680);
    setTimeout(function () { setBar("0%", 0, 0); }, 1100);
  }

  // ---- leaving a page: fade out, push the line forward, then go ----
  window.goTo = function (href) {
    if (leaving) return;
    if (reduce) { window.location.href = href; return; }
    leaving = true;
    document.body.classList.add("leaving");
    setBar("0%", 0, 1);
    void bar.offsetWidth;
    setBar("80%", 350, 1);
    store(NAV_FLAG, "1");
    setTimeout(function () { window.location.href = href; }, 380);
  };

  // Links to other pages of the site use the transition
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    var url;
    try { url = new URL(a.href, window.location.href); } catch (err) { return; }
    if (url.protocol !== window.location.protocol || url.host !== window.location.host) return; // mailto:, tel:, other sites
    if (url.pathname === window.location.pathname && url.search === window.location.search) return; // same page or #link
    e.preventDefault();
    window.goTo(url.href);
  });

  // Back / forward button: undo the fade-out if the old page comes back from the browser cache
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    leaving = false;
    document.body.classList.remove("leaving");
    setBar("0%", 0, 0);
    drop(NAV_FLAG);
  });

  // ---- mark the current page in the nav ----
  var links = document.getElementById("links");
  if (links) {
    links.querySelectorAll("a:not(.btn)").forEach(function (a) {
      if (a.pathname === window.location.pathname) a.setAttribute("aria-current", "page");
    });
  }

  // ---- scroll animations: sections rise in as they come into view ----
  var REVEAL = [
    ".why h2", ".why .sub",
    ".bt h2", ".bt .sub", ".bt-types", ".bt-panel", ".hour h2", ".hour .sub", ".hour-steps li",
    ".campaigns h2", ".campaigns .sub", ".camp-filters", ".camp-card",
    ".cta",
    ".fb-intro h1", ".fb-intro p", ".fb-search", ".cg",
    ".dn-intro h1", ".dn-intro p", ".dn-steps",
    ".gate-card"
  ].join(",");

  function setupReveal() {
    var h0 = document.querySelector(".cards");
    if (h0 && (reduce || !("IntersectionObserver" in window))) h0.classList.add("dealt");
    if (reduce || !("IntersectionObserver" in window)) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        io.unobserve(t);
        t.classList.add("fx-in");
        // after the animation, hand the element back to its normal styles (keeps hover effects working)
        t.addEventListener("animationend", function done(ev) {
          if (ev.target !== t) return;
          t.classList.remove("fx", "fx-in");
          t.style.removeProperty("--fx-delay");
          t.removeEventListener("animationend", done);
        });
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    // cards: closed deck that fans out when scrolled into view
    var hand = document.querySelector(".cards");
    if (hand) {
      var dealIo = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        dealIo.disconnect();
        hand.classList.add("dealt");
      }, { threshold: 0.35 });
      dealIo.observe(hand);
    }

    document.querySelectorAll(REVEAL).forEach(function (el) {
      var n = 0;
      for (var s = el.previousElementSibling; s; s = s.previousElementSibling) {
        if (s.matches(REVEAL)) n++;
      }
      el.style.setProperty("--fx-delay", Math.min(n, 5) * 0.1 + "s");
      el.classList.add("fx");
      io.observe(el);
    });
  }

  // wait until every script has built its content (campaign cards, etc.)
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupReveal);
  else setupReveal();
})();

// ===== About Us page (about.html): scroll animations, contact form popup and the "Other" subject box =====
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canWatch = "IntersectionObserver" in window;

  // ---- Scroll animations ----
  // Each section animates in once, the first time it scrolls into view, and then stays visible.
  function revealOnce(elements, className, threshold) {
    if (!elements.length) return;
    if (reduce || !canWatch) {
      elements.forEach(function (el) { el.classList.add(className); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add(className);
        io.unobserve(entry.target);
      });
    }, { threshold: threshold });
    elements.forEach(function (el) { io.observe(el); });
  }

  // Our Story and Meet the Team
  revealOnce(Array.prototype.slice.call(document.querySelectorAll(".reveal")), "visible", 0.15);

  // Our Core Values
  revealOnce(Array.prototype.slice.call(document.querySelectorAll(".vgmo")), "in-view", 0.15);

  // Contact section: the banner and the three cards
  var contact = document.getElementById("contact");
  if (contact && !reduce && canWatch) {
    contact.classList.add("anim-ready");
    revealOnce(
      Array.prototype.slice.call(contact.querySelectorAll(".contact-banner-text, .contact-banner-image, .contact-card")),
      "contact-in",
      0.15
    );
  }

  // ---- Contact form: success popup ----
  var form = document.getElementById("contact-form");
  var popup = document.getElementById("contact-success");
  var closeBtn = document.getElementById("success-close");
  if (!form || !popup || !closeBtn) return;

  function openPopup() {
    popup.classList.add("show");
    popup.setAttribute("aria-hidden", "false");
    closeBtn.focus();
  }

  function closePopup() {
    popup.classList.remove("show");
    popup.setAttribute("aria-hidden", "true");
  }

  // Frontend prototype: the message is not sent anywhere yet.
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    form.reset();
    openPopup();
  });

  closeBtn.addEventListener("click", closePopup);
  popup.addEventListener("click", function (e) {
    if (e.target === popup) closePopup();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && popup.classList.contains("show")) closePopup();
  });

  // ---- "Other" subject: show a text box so the person can type their own subject ----
  var subject = document.getElementById("contact-subject");
  var other = document.getElementById("contact-subject-other");
  if (!subject || !other) return;

  function syncOther() {
    var isOther = subject.value === "Other";
    other.hidden = !isOther;
    other.required = isOther;
    if (!isOther) other.value = "";
  }

  subject.addEventListener("change", function () {
    syncOther();
    if (subject.value === "Other") other.focus();
  });
  form.addEventListener("reset", function () {
    setTimeout(syncOther, 0); // after the form has finished resetting
  });
})();
// ===== Card spotlight (design only): a soft light follows the mouse over the cards =====
// It just tells the CSS where the mouse is, using two variables: --mx and --my.
// The glow itself is drawn in css/theme.css (section "SPOTLIGHT").
(function () {
  // Phones and tablets have no mouse, so skip it there
  if (window.matchMedia && window.matchMedia("(hover: none)").matches) return;

  // Every box that gets the glow
  var BOXES = ".bt-panel, .camp-card, .fb-card, .dn-center, .member, .hour-steps li, .vgmo .card, " +
              ".contact-card, .gate-card, .auth-card, .dn-item, .camp-filters, .fb-search";

  document.addEventListener("pointermove", function (e) {
    var box = e.target.closest ? e.target.closest(BOXES) : null;
    if (!box) return;
    var r = box.getBoundingClientRect();
    box.style.setProperty("--mx", (e.clientX - r.left) + "px");
    box.style.setProperty("--my", (e.clientY - r.top) + "px");
  });
})();

// ===== Home page: click a "Why Donate Blood?" card to read it in a popup =====
(function () {
  var cards = document.querySelectorAll(".why .card");
  if (!cards.length) return;

  var current = 0;        // which card is showing in the popup
  var opener = null;      // the card that was clicked (focus goes back to it on close)

  // Build the popup once (it reuses the site's .modal styles)
  var box = document.createElement("div");
  box.className = "modal why-modal";
  box.innerHTML =
    '<div class="modal-box why-box" role="dialog" aria-modal="true" aria-labelledby="why-title">' +
      '<button type="button" class="modal-x" aria-label="Close">×</button>' +
      '<div class="why-body">' +
        '<span class="why-no" id="why-no"></span>' +
        '<h3 id="why-title"></h3>' +
        '<p id="why-text"></p>' +
      '</div>' +
      '<div class="why-nav">' +
        '<button type="button" class="why-arrow why-prev" aria-label="Previous">‹</button>' +
        '<div class="why-dots"></div>' +
        '<button type="button" class="why-arrow why-next" aria-label="Next">›</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(box);

  var dialog = box.querySelector(".why-box");
  var body = box.querySelector(".why-body");
  var dotsBox = box.querySelector(".why-dots");
  var dots = [];

  // One dot per card
  cards.forEach(function (c, i) {
    var d = document.createElement("button");
    d.type = "button";
    d.className = "why-dot";
    d.setAttribute("aria-label", "Show card " + (i + 1));
    d.addEventListener("click", function () { show(i); });
    dotsBox.appendChild(d);
    dots.push(d);
  });

  // Fill the popup with the text of card number n (the text is copied from the page)
  function show(n) {
    current = (n + cards.length) % cards.length;
    var card = cards[current];
    document.getElementById("why-no").textContent = card.querySelector(".card-no").textContent;
    document.getElementById("why-title").textContent = card.querySelector("h3").textContent;
    document.getElementById("why-text").textContent = card.querySelector("p").textContent;
    dialog.classList.toggle("why-dark", card.classList.contains("card-dark"));
    dots.forEach(function (d, i) {
      d.classList.toggle("on", i === current);
      d.setAttribute("aria-current", i === current ? "true" : "false");
    });
    // restart the small slide-in animation
    body.classList.remove("why-swap");
    void body.offsetWidth;
    body.classList.add("why-swap");
  }

  function open(n) {
    opener = cards[n];
    show(n);
    box.classList.add("open");
    box.querySelector(".modal-x").focus();
  }

  function close() {
    if (!box.classList.contains("open")) return;
    box.classList.remove("open");
    if (opener) opener.focus();
  }

  // Make each card clickable and keyboard friendly
  cards.forEach(function (card, i) {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.addEventListener("click", function () { open(i); });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); }
    });
  });

  box.querySelector(".why-prev").addEventListener("click", function () { show(current - 1); });
  box.querySelector(".why-next").addEventListener("click", function () { show(current + 1); });
  box.querySelector(".modal-x").addEventListener("click", close);
  box.addEventListener("click", function (e) { if (e.target === box) close(); });
  document.addEventListener("keydown", function (e) {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
})();