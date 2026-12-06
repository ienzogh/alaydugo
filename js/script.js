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
      (window.goTo || function (u) { window.location.href = u; })("index.html");
    });
  }

  box.classList.add("open");
}

// Nav: no Register button once logged in
var registerLink = document.querySelector(".nav .btn-red");
if (registerLink && currentUser) {
  registerLink.parentNode.hidden = true;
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
      '<div class="modal-head"><h3 id="sos-title">\uD83D\uDEA8 Urgent blood needed?</h3>' +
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

// Scroll reveal for about team css
const revealEls = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      } else {
        entry.target.classList.remove('visible');
      }
    });
  }, { threshold: 0.2 });

  revealEls.forEach(el => observer.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('visible'));
}

const vgmo = document.querySelector('.vgmo');
if (vgmo) {
  new IntersectionObserver(([entry]) => {
    vgmo.classList.toggle('in-view', entry.isIntersecting);
  }, { threshold: 0.2 }).observe(vgmo);
}

// ===== Page transitions: red progress line, sliding nav line, fades and scroll animations =====
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NAV_FLAG = "alaydugo_nav";       // set while leaving a page, so the next page continues the line
  var LINE_KEY = "alaydugo_navline";   // where the nav line was on the previous page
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

  // ---- red line that slides between the nav links from page to page ----
  var links = document.getElementById("links");
  if (links) {
    var current = null;
    links.querySelectorAll("a:not(.btn)").forEach(function (a) {
      if (a.pathname === window.location.pathname) {
        current = a;
        a.setAttribute("aria-current", "page");
      }
    });

    if (!reduce) {
      var line = document.createElement("span");
      line.className = "nav-line";
      line.setAttribute("aria-hidden", "true");
      links.appendChild(line);

      var place = function (r, ms, opacity) {
        line.style.transition = ms ? "left " + ms + "ms cubic-bezier(.4,0,.2,1), width " + ms + "ms cubic-bezier(.4,0,.2,1), opacity .3s ease" : "none";
        line.style.left = r.left + "px";
        line.style.width = r.width + "px";
        line.style.opacity = opacity;
      };
      var rectOf = function (a) { return { left: a.offsetLeft, width: a.offsetWidth }; };

      var prev = null;
      try { prev = JSON.parse(read(LINE_KEY)); } catch (err) {}
      var cur = current ? rectOf(current) : null;

      if (cur) {
        // start where the line was on the previous page (or grow from the middle), then slide
        place(prev || { left: cur.left + cur.width / 2, width: 0 }, 0, prev ? 1 : 0);
        void line.offsetWidth;
        place(cur, 450, 1);
      } else if (prev) {
        // this page has no nav link (home): the line shrinks away
        place(prev, 0, 1);
        void line.offsetWidth;
        place({ left: prev.left + prev.width / 2, width: 0 }, 350, 0);
      }
      store(LINE_KEY, JSON.stringify(cur));

      window.addEventListener("resize", function () {
        if (current) place(rectOf(current), 0, 1);
      });
    }
  }

  // ---- scroll animations: sections rise in as they come into view ----
  var REVEAL = [
    ".why h2", ".why .sub", ".why .card",
    ".how-label", ".how h2", ".how .step",
    ".campaigns h2", ".campaigns .sub", ".camp-filters", ".camp-card",
    ".cta",
    ".fb-intro h1", ".fb-intro p", ".fb-search", ".cg",
    ".dn-intro h1", ".dn-intro p", ".dn-steps",
    ".gate-card"
  ].join(",");

  function setupReveal() {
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


// CONTACT US: MESSAGE SUCCESS POPUP

(function () {
  var contactForm = document.getElementById("contact-form");
  var successPopup = document.getElementById("contact-success");
  var closeButton = document.getElementById("success-close");

  if (!contactForm || !successPopup || !closeButton) return;

  // Show success popup after submitting the form
  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();

    // Check if all required fields are completed
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    // Reset the form for another message
    contactForm.reset();

    // Show popup
    successPopup.classList.add("show");
    successPopup.setAttribute("aria-hidden", "false");
  });

  // Close popup
  function closeSuccessPopup() {
    successPopup.classList.remove("show");
    successPopup.setAttribute("aria-hidden", "true");
  }

  closeButton.addEventListener("click", closeSuccessPopup);

  // Close when clicking outside the popup
  successPopup.addEventListener("click", function (e) {
    if (e.target === successPopup) {
      closeSuccessPopup();
    }
  });

  // Close when pressing Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && successPopup.classList.contains("show")) {
      closeSuccessPopup();
    }
  });

})();