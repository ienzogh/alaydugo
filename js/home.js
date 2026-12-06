// Home page: blood type compatibility chart (red blood cells)
(function () {
  var box = document.getElementById("bt-types");
  if (!box) return;

  var TYPES = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];
  var GIVES_TO = {
    "O-": TYPES.slice(),
    "O+": ["O+", "A+", "B+", "AB+"],
    "A-": ["A-", "A+", "AB-", "AB+"],
    "A+": ["A+", "AB+"],
    "B-": ["B-", "B+", "AB-", "AB+"],
    "B+": ["B+", "AB+"],
    "AB-": ["AB-", "AB+"],
    "AB+": ["AB+"]
  };
  var NOTES = {
    "O-": "O- is the universal red cell donor type, so hospitals need it in emergencies.",
    "O+": "O+ is the most common type, so it is needed all the time.",
    "A-": "A- is a rarer type and can be given to both A and AB patients.",
    "A+": "A+ is common and can be given to A+ and AB+ patients.",
    "B-": "B- is a rarer type and can be given to both B and AB patients.",
    "B+": "B+ can be given to B+ and AB+ patients.",
    "AB-": "AB- is one of the rarest types and can be given to AB patients.",
    "AB+": "AB+ is the universal recipient: it can receive red cells from every type."
  };

  var give = document.getElementById("bt-give");
  var get = document.getElementById("bt-get");
  var note = document.getElementById("bt-note");
  var buttons = {};

  function fmt(t) { return t.replace("-", "\u2212"); }

  function chips(target, list) {
    target.innerHTML = "";
    list.forEach(function (t) {
      var s = document.createElement("span");
      s.textContent = fmt(t);
      target.appendChild(s);
    });
  }

  function pick(type) {
    var to = GIVES_TO[type];
    var from = TYPES.filter(function (d) { return GIVES_TO[d].indexOf(type) !== -1; });
    TYPES.forEach(function (t) {
      var b = buttons[t];
      b.classList.toggle("on", t === type);
      b.classList.toggle("can", t !== type && to.indexOf(t) !== -1);
      b.setAttribute("aria-pressed", String(t === type));
    });
    chips(give, to);
    chips(get, from);
    note.textContent = NOTES[type] + " Dashed types above can receive your red cells. This chart is for red blood cells.";
  }

  TYPES.forEach(function (t) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = fmt(t);
    b.addEventListener("click", function () { pick(t); });
    box.appendChild(b);
    buttons[t] = b;
  });
  pick("O-");
})();