// Campaigns section on the home page (index.html): search, filter and register for blood donation drives.
// Frontend prototype: the campaigns below are SAMPLE data and registrations stay in this browser only.
(function () {
  var grid = document.getElementById("camp-grid");
  if (!grid) return;

  var CAMPAIGNS = [
    {
      id: "sample-1",
      title: "Community Blood Donation Drive",
      image: "sample_pics/sample1.jpg",
      date: "2026-12-05",
      organizer: "AlayDugo Volunteers",
      start: "08:00",
      end: "15:00",
      venue: "CTU Main Campus Gymnasium",
      address: "Corner M.J. Cuenco Ave. and R. Palma St., Cebu City",
      description: "Join our community drive and give the gift of life. Light snacks are provided for every donor."
    },
    {
      id: "sample-2",
      title: "Barangay Blood Donation Day",
      image: "sample_pics/sample2.jpg",
      date: "2026-12-12",
      organizer: "AlayDugo Student Volunteers",
      start: "09:00",
      end: "16:00",
      venue: "Liloan Municipal Gymnasium",
      address: "Poblacion, Liloan, Cebu",
      description: "A one-day donation event for residents of Liloan and nearby towns. Please bring a valid ID."
    }
  ];

  var STORE = "alaydugo_camps"; // cleared on log out (see script.js)
  var ICONS = {
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2v3M17 2v3M3.5 9h17M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 19 20.500H5A1.5 1.5 0 0 1 3.500 19V6A1.5 1.5 0 0 1 5 4.500z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5.500l3.500 2"/></svg>',
    location: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.500s7-6.200 7-12a7 7 0 0 0-14 0c0 5.800 7 12 7 12z"/><circle cx="12" cy="9.500" r="2.500"/></svg>',
    organizer: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7"/></svg>'
  };
  var DROP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500S5 10 5 15a7 7 0 0 0 14 0c0-5-7-12.500-7-12.500z"/></svg>';

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  // ---- dates and times ----
  function todayIso() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function parts(s) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }
  function clock(t) {
    var p = t.split(":"), h = +p[0];
    return (h % 12 || 12) + ":" + p[1] + " " + (h < 12 ? "AM" : "PM");
  }
  function longDate(s) {
    return parts(s).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  }

  // ---- registrations (kept per browser while logged in) ----
  function loadRegs() {
    try {
      var s = JSON.parse(localStorage.getItem(STORE));
      return Array.isArray(s) ? s : [];
    } catch (e) { return []; }
  }
  var regs = getUser() ? loadRegs() : [];
  function saveRegs() {
    try { localStorage.setItem(STORE, JSON.stringify(regs)); } catch (e) {}
  }

  // ---- card ----
  function metaRow(icon, text) {
    var li = el("li");
    var i = el("span", "camp-ico");
    i.innerHTML = ICONS[icon];
    li.appendChild(i);
    li.appendChild(el("span", "", text));
    return li;
  }

  function card(c) {
    var art = el("article", "camp-card");

    var img = el("div", "camp-img");
    var photo = el("img");
    photo.src = c.image;
    photo.alt = "";
    photo.loading = "lazy";
    // No photo yet: fall back to the red drop on the gradient
    photo.addEventListener("error", function () { photo.remove(); img.insertAdjacentHTML("beforeend", DROP); });
    img.appendChild(photo);
    var d = parts(c.date);
    var badge = el("div", "camp-date");
    badge.appendChild(el("span", "m", d.toLocaleDateString("en-US", { month: "short" }).toUpperCase()));
    badge.appendChild(el("span", "d", String(d.getDate())));
    img.appendChild(badge);
    art.appendChild(img);

    var body = el("div", "camp-body");
    body.appendChild(el("h3", "", c.title));
    var meta = el("ul", "camp-meta");
    meta.appendChild(metaRow("calendar", longDate(c.date)));
    meta.appendChild(metaRow("clock", clock(c.start) + " – " + clock(c.end)));
    meta.appendChild(metaRow("location", c.venue + ", " + c.address));
    meta.appendChild(metaRow("organizer", "Organized by " + c.organizer));
    body.appendChild(meta);
    body.appendChild(el("p", "camp-desc", c.description));

    var btn = el("button", "btn btn-register");
    btn.type = "button";
    function label() {
      var on = regs.indexOf(c.id) !== -1;
      btn.textContent = on ? "Registered ✓" : "Register";
      btn.classList.toggle("registered", on);
    }
    label();
    btn.addEventListener("click", function () {
      if (!getUser()) {
        showToast("Please log in to register for a campaign.");
        setTimeout(function () { (window.goTo || function (u) { window.location.href = u; })("auth.html#login"); }, 900);
        return;
      }
      if (regs.indexOf(c.id) !== -1) { askCancel(c, function () { regs.splice(regs.indexOf(c.id), 1); saveRegs(); label(); showToast("Registration cancelled"); }); return; }
      regs.push(c.id);
      saveRegs();
      label();
      showToast("You're registered for " + c.title);
    });
    body.appendChild(btn);
    art.appendChild(body);
    return art;
  }

  // ---- cancel popup ----
  var modal = $("camp-modal"), onYes = null;
  function closeModal() { modal.classList.remove("open"); onYes = null; }
  function askCancel(c, yes) {
    $("camp-modal-text").textContent = "Cancel your registration for " + c.title + "?";
    onYes = yes;
    modal.classList.add("open");
  }
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  modal.querySelectorAll(".modal-x, .modal-cancel").forEach(function (b) { b.addEventListener("click", closeModal); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  $("camp-modal-yes").addEventListener("click", function () { var f = onYes; closeModal(); if (f) f(); });

  // ---- filters ----
  var searchInp = $("camp-search"), addrInp = $("camp-address"), dateInp = $("camp-date");

  function render() {
    var q = searchInp.value.trim().toLowerCase();
    var a = addrInp.value.trim().toLowerCase();
    var day = dateInp.value;
    var today = todayIso();

    var list = CAMPAIGNS.filter(function (c) {
      if (c.date < today) return false; // past campaigns are not shown
      if (q && (c.title + " " + c.venue + " " + c.organizer).toLowerCase().indexOf(q) === -1) return false;
      if (a && (c.venue + " " + c.address).toLowerCase().indexOf(a) === -1) return false;
      if (day && c.date !== day) return false;
      return true;
    }).sort(function (x, y) { return x.date < y.date ? -1 : x.date > y.date ? 1 : 0; });

    grid.innerHTML = "";
    list.forEach(function (c) { grid.appendChild(card(c)); });
    $("camp-empty").hidden = list.length > 0;
  }

  [searchInp, addrInp, dateInp].forEach(function (i) { i.addEventListener("input", render); });
  $("camp-reset").addEventListener("click", function () {
    searchInp.value = ""; addrInp.value = ""; dateInp.value = "";
    render();
  });

  render();
})();