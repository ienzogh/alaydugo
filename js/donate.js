// Donate Now page: eligibility check, center search and appointment booking.
// Frontend prototype: selections live in JavaScript variables only. Nothing is saved or sent.

// ===== Eligibility checker (step 1) =====
// Preliminary donor screening for step 1 of the Donate Now page.
// A guide only: qualified blood donation staff make the final decision.
// Everything is inside (function () { ... })() so these names never clash with js/script.js.
(function () {

  /* =====================================================
     1. SETTINGS - the rules live here so they are easy to change
     ===================================================== */
  var MIN_AGE = 16;
  var ADULT_AGE = 18;
  var MAX_AGE = 65;
  var MIN_WEIGHT_KG = 50;
  var MIN_WEIGHT_LB = 110;
  var MIN_SLEEP_HOURS = 5;

  // false = the "Find Donation Centers" button stays off while any answer doesn't meet the guide.
  // true  = people can still continue, and staff review those answers (the old behaviour of this page).
  var ALLOW_CONTINUE_WITH_PROBLEMS = false;

  // The six cards, in the order they appear on the page.
  var CARD_NAMES = ["age", "weight", "rest", "donation", "health", "tattoo"];
  var CARD_LABELS = {
    age: "Age",
    weight: "Weight",
    rest: "Rest & Hydration",
    donation: "Last Donation",
    health: "General Health",
    tattoo: "Tattoos & Piercings"
  };

  // Each card is always in ONE of these states:
  //   "incomplete" = not answered yet
  //   "ok"         = answered and meets the guide
  //   "unsure"     = answered "not sure": staff will review (does NOT block)
  //   "problem"    = answered, but does not meet the guide
  //   "error"      = the typed value is not valid (for example age 500)
  var BADGES = {
    incomplete: { mark: "○", text: "Not answered" },
    ok:         { mark: "✓", text: "Ready" },
    unsure:     { mark: "!", text: "Staff Review" },
    problem:    { mark: "✕", text: "Doesn't meet guide" },
    error:      { mark: "✕", text: "Check answer" }
  };

  // Remembers the current state of each card, for example statuses.age = "ok"
  var statuses = {};

  // Remembers which weight unit was selected last (used when converting)
  var lastUnit = "kg";


  /* =====================================================
     2. FINDING THINGS ON THE PAGE
     ===================================================== */
  var form = document.getElementById("eligibility-form");
  var ageInput = document.getElementById("age");
  var weightInput = document.getElementById("weight");
  var sleepInput = document.getElementById("sleep");
  var findButton = document.getElementById("find-btn");


  /* =====================================================
     3. SMALL HELPERS
     ===================================================== */

  // Returns the value of the chosen radio button in a group, or "" if none is chosen.
  function getRadioValue(groupName) {
    var radios = document.getElementsByName(groupName);
    for (var i = 0; i < radios.length; i++) {
      if (radios[i].checked) {
        return radios[i].value;
      }
    }
    return "";
  }

  // Changes an element's text only when it is different.
  // (Screen readers re-read live text whenever it is rewritten, even if it is the same.)
  function setText(element, text) {
    if (element.textContent !== text) {
      element.textContent = text;
    }
  }

  // Updates one card: its colour class, its badge, and the message under it.
  function setCardState(cardName, status, message) {
    var card = document.getElementById("card-" + cardName);
    var badge = document.getElementById("badge-" + cardName);
    var messageBox = document.getElementById("msg-" + cardName);

    // Remove every old state class, then add the new one
    card.classList.remove("dn-state-incomplete", "dn-state-ok", "dn-state-unsure", "dn-state-problem", "dn-state-error");
    card.classList.add("dn-state-" + status);

    // The badge only changes when the state changes. It always has a symbol AND words.
    if (statuses[cardName] !== status) {
      badge.innerHTML = '<span class="dn-badge-mark" aria-hidden="true">' + BADGES[status].mark + "</span> " + BADGES[status].text;
    }

    setText(messageBox, message);

    // Remember it so the banner and the result can use it later
    statuses[cardName] = status;
  }

  // Marks an input as invalid for screen readers (and for the red border), or clears the mark.
  function setInvalid(inputBox, isInvalid) {
    if (isInvalid) {
      inputBox.setAttribute("aria-invalid", "true");
    } else {
      inputBox.removeAttribute("aria-invalid");
    }
  }

  // Highlights the option cards and health chips the person has picked.
  // (The highlight colour comes from the card's state, so it turns green, amber or red.)
  function markSelectedOptions() {
    var choices = document.querySelectorAll(".dn-option, .dn-chip-opt");
    for (var i = 0; i < choices.length; i++) {
      var input = choices[i].querySelector("input");
      if (input.checked) {
        choices[i].classList.add("is-selected");
      } else {
        choices[i].classList.remove("is-selected");
      }
    }
  }


  /* =====================================================
     4. THE SIX CHECK FUNCTIONS - one per card
     Each one reads the answers, decides the state, and calls setCardState().
     ===================================================== */

  // ---------- AGE ----------
  function checkAge() {
    var text = ageInput.value.trim();
    var consentBox = document.getElementById("consent-group");
    var age = Number(text);

    // Nothing typed yet
    if (text === "") {
      consentBox.hidden = true;
      setInvalid(ageInput, false);
      setCardState("age", "incomplete", "Enter your age in whole years.");
      return;
    }

    // Typed something that is not a sensible whole number
    if (isNaN(age) || age % 1 !== 0 || age < 1 || age > 120) {
      consentBox.hidden = true;
      setInvalid(ageInput, true);
      setCardState("age", "error", "Error: enter your age as a whole number from 1 to 120.");
      return;
    }

    setInvalid(ageInput, false);

    if (age < MIN_AGE) {
      consentBox.hidden = true;
      setCardState("age", "problem", "You need to be at least 16 to donate. You can come back when you're 16.");
      return;
    }

    if (age > MAX_AGE) {
      consentBox.hidden = true;
      setCardState("age", "problem", "This guide covers ages 16–65. Please ask donation staff if you are older.");
      return;
    }

    // Ages 16 and 17 need a parent's consent, so show that extra question
    if (age < ADULT_AGE) {
      consentBox.hidden = false;
      var consent = getRadioValue("consent");

      if (consent === "") {
        setCardState("age", "incomplete", "Donors aged 16–17 need parental consent. Please answer the question above.");
      } else if (consent === "yes") {
        setCardState("age", "ok", "Age requirement met. Bring your written parental consent.");
      } else {
        setCardState("age", "problem", "Parental consent is required for ages 16–17.");
      }
      return;
    }

    // 18 to 65: all good
    consentBox.hidden = true;
    setCardState("age", "ok", "Standard donor age requirement met.");
  }

  // The - and + buttons next to the age box. amount is -1 or +1.
  function changeAge(amount) {
    var age = Number(ageInput.value);

    if (ageInput.value.trim() === "" || isNaN(age)) {
      age = ADULT_AGE;                 // empty box: start at 18
    } else {
      age = Math.round(age) + amount;
    }

    if (age < 1) {
      age = 1;
    }
    if (age > 120) {
      age = 120;
    }

    ageInput.value = age;
    checkEverything();                 // typing fires this automatically, but setting .value does not
  }

  // ---------- WEIGHT ----------
  function checkWeight() {
    var unit = getRadioValue("unit");
    var text = weightInput.value.trim();
    var weight = Number(text);
    var minimum;
    var unitName;
    var ruleText;
    var lowestSensible;
    var highestSensible;

    // Pick the numbers that match the chosen unit
    if (unit === "lb") {
      minimum = MIN_WEIGHT_LB;
      unitName = "lbs";
      ruleText = "At least 110 lbs (50 kg)";
      lowestSensible = 44;
      highestSensible = 660;
    } else {
      minimum = MIN_WEIGHT_KG;
      unitName = "kg";
      ruleText = "At least 50 kg (110 lbs)";
      lowestSensible = 20;
      highestSensible = 300;
    }

    // The small rule text under the title changes with the unit
    setText(document.getElementById("weight-threshold"), ruleText);

    if (text === "") {
      setInvalid(weightInput, false);
      setCardState("weight", "incomplete", "Enter your weight.");
      return;
    }

    if (isNaN(weight) || weight < lowestSensible || weight > highestSensible) {
      setInvalid(weightInput, true);
      setCardState("weight", "error", "Error: check your weight and unit (" + unitName + ").");
      return;
    }

    setInvalid(weightInput, false);

    if (weight < minimum) {
      setCardState("weight", "problem", "Below the minimum of " + minimum + " " + unitName + ".");
    } else {
      setCardState("weight", "ok", "Minimum weight requirement met (≥ " + minimum + " " + unitName + ").");
    }
  }

  // When the person flips kg <-> lbs, convert the number so it stays correct.
  function handleUnitChange() {
    var unit = getRadioValue("unit");
    var text = weightInput.value.trim();

    if (text !== "" && !isNaN(Number(text)) && unit !== lastUnit) {
      var weight = Number(text);
      if (unit === "lb") {
        weight = weight * 2.20462;   // kg -> lbs
      } else {
        weight = weight / 2.20462;   // lbs -> kg
      }
      weightInput.value = Math.round(weight * 10) / 10;   // keep 1 decimal
    }

    lastUnit = unit;
  }

  // ---------- REST & HYDRATION ----------
  function checkRest() {
    var sleepText = sleepInput.value.trim();
    var sleep = Number(sleepText);
    var alcohol = getRadioValue("alcohol");
    var problems = "";

    // Sleep typed but not sensible
    if (sleepText !== "" && (isNaN(sleep) || sleep < 0 || sleep > 24)) {
      setInvalid(sleepInput, true);
      setCardState("rest", "error", "Error: enter sleep hours from 0 to 24.");
      return;
    }
    setInvalid(sleepInput, false);

    // Collect everything that does not meet the guide
    if (sleepText !== "" && sleep < MIN_SLEEP_HOURS) {
      problems = problems + "Try to sleep at least 5 hours before donating. ";
    }
    if (alcohol === "yes") {
      problems = problems + "Avoid alcohol for 24 hours before donating.";
    }

    if (problems !== "") {
      setCardState("rest", "problem", problems);
    } else if (sleepText === "" || alcohol === "") {
      setCardState("rest", "incomplete", "Answer both questions.");
    } else {
      setCardState("rest", "ok", "Rest guide met. Remember to drink plenty of water.");
    }
  }

  // ---------- LAST DONATION ----------
  function checkDonation() {
    var answer = getRadioValue("donation");

    if (answer === "") {
      setCardState("donation", "incomplete", "Choose one answer.");
    } else if (answer === "first") {
      setCardState("donation", "ok", "Welcome, first-time donor!");
    } else if (answer === "over3") {
      setCardState("donation", "ok", "Donation interval requirement met.");
    } else if (answer === "under3") {
      setCardState("donation", "problem", "Please wait until 3 months have passed since your last donation.");
    } else {
      setCardState("donation", "unsure", "Staff will confirm when you last donated.");
    }
  }

  // ---------- GENERAL HEALTH ----------
  function checkHealth() {
    var fever = document.getElementById("h-fever").checked;
    var cough = document.getElementById("h-cough").checked;
    var cold = document.getElementById("h-cold").checked;
    var none = document.getElementById("h-none").checked;
    var unsure = document.getElementById("h-unsure").checked;

    // The optional text box only appears for "not sure / other concern"
    document.getElementById("health-note-group").hidden = !unsure;

    if (fever || cough || cold) {
      setCardState("health", "problem", "You may need to wait until you feel well before donating.");
    } else if (unsure) {
      setCardState("health", "unsure", "Please talk to donation staff about your health concern.");
    } else if (none) {
      setCardState("health", "ok", "No fever, cough, or cold reported.");
    } else {
      setCardState("health", "incomplete", "Pick everything that applies, or \"None of these\".");
    }
  }

  // Keeps the checkboxes from contradicting each other.
  // Called whenever one of the health checkboxes is clicked.
  function handleHealthChange(clickedBox) {
    var fever = document.getElementById("h-fever");
    var cough = document.getElementById("h-cough");
    var cold = document.getElementById("h-cold");
    var none = document.getElementById("h-none");
    var unsure = document.getElementById("h-unsure");

    if (!clickedBox.checked) {
      return;   // un-ticking never causes a conflict
    }

    if (clickedBox === none) {
      // "None of these" clears every other box
      fever.checked = false;
      cough.checked = false;
      cold.checked = false;
      unsure.checked = false;
    } else {
      // Any other box clears "None of these"
      none.checked = false;
    }
  }

  // ---------- TATTOOS & PIERCINGS ----------
  function checkTattoo() {
    var answer = getRadioValue("tattoo");

    if (answer === "") {
      setCardState("tattoo", "incomplete", "Choose one answer.");
    } else if (answer === "none") {
      setCardState("tattoo", "ok", "No recent tattoo or piercing.");
    } else if (answer === "over12") {
      setCardState("tattoo", "ok", "At least 12 months have passed since your last tattoo or piercing.");
    } else if (answer === "within12") {
      setCardState("tattoo", "problem", "Please wait 12 months after a tattoo or piercing.");
    } else {
      setCardState("tattoo", "unsure", "Staff will review when you had it done.");
    }
  }


  /* =====================================================
     5. SUMMARY: banner, bottom bar, and the button
     ===================================================== */

  // Sorts the six cards into lists by state and returns the lists of names.
  function collectSummary() {
    var summary = { incomplete: [], problem: [], unsure: [], ok: [] };

    for (var i = 0; i < CARD_NAMES.length; i++) {
      var name = CARD_NAMES[i];
      var status = statuses[name];

      if (status === "error") {
        status = "problem";   // an invalid entry counts as something to fix
      }
      summary[status].push(CARD_LABELS[name]);
    }
    return summary;
  }

  // "1 item" or "3 items"
  function countWord(number) {
    if (number === 1) {
      return "1 item";
    }
    return number + " items";
  }

  // Rewrites the summary card, the bottom bar and the button every time an answer changes.
  function updateIncompleteCount() {
    var summary = collectSummary();
    var banner = document.getElementById("banner");
    var total = CARD_NAMES.length;
    var answered = total - summary.incomplete.length;
    var titleText;
    var bodyText;
    var pillText;
    var barTitle;
    var barText;

    banner.classList.remove("dn-banner-incomplete", "dn-banner-problem", "dn-banner-ok", "has-review");

    if (summary.incomplete.length > 0) {
      // Some questions are still unanswered: say exactly which ones
      banner.classList.add("dn-banner-incomplete");
      setText(document.getElementById("banner-icon"), "!");
      if (summary.incomplete.length === 1) {
        titleText = "1 question still needs an answer";
      } else {
        titleText = summary.incomplete.length + " questions still need an answer";
      }
      bodyText = summary.incomplete.join(", ");
      pillText = answered + " of " + total + " done";
      barTitle = "Screening in progress";
      barText = "Answer the remaining questions to continue.";
    } else if (summary.problem.length > 0) {
      // Everything answered, but some answers do not meet the guide
      banner.classList.add("dn-banner-problem");
      setText(document.getElementById("banner-icon"), "✕");
      titleText = "Some answers don't meet the guide yet";
      bodyText = "Please review: " + summary.problem.join(", ");
      pillText = countWord(summary.problem.length) + " to review";
      barTitle = "Check your answers";
      barText = "Some answers don't meet the guide yet.";
      if (ALLOW_CONTINUE_WITH_PROBLEMS) {
        barText = "You can still continue. Staff will review them.";
      }
    } else {
      // All answered and nothing blocks the donor
      banner.classList.add("dn-banner-ok");
      setText(document.getElementById("banner-icon"), "✓");
      titleText = "All " + total + " screening items answered";
      if (summary.unsure.length > 0) {
        banner.classList.add("has-review");
        bodyText = "Medical staff will confirm " + summary.unsure.join(", ") + " during screening.";
        pillText = countWord(summary.unsure.length) + " for nurse review";
      } else {
        bodyText = "You meet the preliminary guide. Final clearance happens at medical screening.";
        pillText = "Ready to go";
      }
      barTitle = "Screening Complete";
      barText = "Final medical clearance is confirmed on-site by donation staff.";
    }

    setText(document.getElementById("banner-title"), titleText);
    setText(document.getElementById("banner-text"), bodyText);
    setText(document.getElementById("banner-pill"), pillText);
    setText(document.getElementById("sticky-count"), answered + "/" + total);
    setText(document.getElementById("sticky-title"), barTitle);
    setText(document.getElementById("sticky-sub"), barText);

    // The button turns on when nothing is missing (and, unless allowed, nothing fails the guide)
    var canContinue = summary.incomplete.length === 0;
    if (summary.problem.length > 0 && !ALLOW_CONTINUE_WITH_PROBLEMS) {
      canContinue = false;
    }
    findButton.disabled = !canContinue;
  }

  // Runs all six checks, then refreshes the highlights and the summary.
  function checkEverything() {
    checkAge();
    checkWeight();
    checkRest();
    checkDonation();
    checkHealth();
    checkTattoo();
    markSelectedOptions();
    updateIncompleteCount();
  }


  /* =====================================================
     6. RESULT PANEL (shown when the button is clicked)
     The "Continue to Find a Center" button inside it is wired up in the second part of this file.
     ===================================================== */
  function addListItems(list, names) {
    for (var i = 0; i < names.length; i++) {
      var li = document.createElement("li");
      li.textContent = names[i];
      list.appendChild(li);
    }
  }

  function showResult() {
    var summary = collectSummary();
    var panel = document.getElementById("result");
    var title = document.getElementById("result-title");
    var text = document.getElementById("result-text");
    var list = document.getElementById("result-list");
    var next = document.getElementById("result-next");
    var continueButton = document.getElementById("to-centers");

    list.innerHTML = "";
    panel.classList.remove("dn-final-ok", "dn-final-review", "dn-final-no");
    continueButton.hidden = false;

    if (summary.incomplete.length > 0) {
      // Safety net: the button should be off, but check again anyway
      panel.classList.add("dn-final-no");
      title.textContent = "Not quite yet";
      text.textContent = "Please answer these first:";
      addListItems(list, summary.incomplete);
      next.textContent = "";
      continueButton.hidden = true;
    } else if (summary.problem.length > 0) {
      // Only reachable when ALLOW_CONTINUE_WITH_PROBLEMS is true
      panel.classList.add("dn-final-review");
      title.textContent = "Needs further review";
      text.textContent = "These answers don't meet the preliminary guide. You can still continue, and donation staff will review them:";
      addListItems(list, summary.problem.concat(summary.unsure));
      next.textContent = "Next: find a donation center near you.";
    } else if (summary.unsure.length > 0) {
      panel.classList.add("dn-final-review");
      title.textContent = "Possibly eligible: staff will confirm";
      text.textContent = "You can go ahead. Donation staff will double-check:";
      addListItems(list, summary.unsure);
      next.textContent = "Next: find a donation center near you.";
    } else {
      panel.classList.add("dn-final-ok");
      title.textContent = "You meet the preliminary requirements";
      text.textContent = "Thank you for being willing to save a life. Final eligibility is decided at medical screening.";
      next.textContent = "Next: find a donation center near you.";
    }

    panel.hidden = false;
    panel.focus();   // moves keyboard and screen reader users to the result
    panel.scrollIntoView({ behavior: "smooth", block: "center" });
  }


  /* =====================================================
     7. SCROLL PROGRESS LINE
     ===================================================== */
  function updateScrollBar() {
    var scrolled = document.documentElement.scrollTop;
    var total = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var percent = 0;

    if (total > 0) {
      percent = (scrolled / total) * 100;
    }
    document.getElementById("scroll-fill").style.width = percent + "%";
  }


  /* =====================================================
     8. WIRING IT ALL TOGETHER (events)
     ===================================================== */

  // Health checkboxes: fix conflicts first (this runs before the form-wide listener below)
  var healthBoxes = document.getElementsByName("health");
  for (var h = 0; h < healthBoxes.length; h++) {
    healthBoxes[h].addEventListener("change", function () {
      handleHealthChange(this);
    });
  }

  // Unit toggle: convert the number first
  var unitRadios = document.getElementsByName("unit");
  for (var u = 0; u < unitRadios.length; u++) {
    unitRadios[u].addEventListener("change", handleUnitChange);
  }

  // The - and + buttons beside the age box
  document.getElementById("age-minus").addEventListener("click", function () {
    changeAge(-1);
  });
  document.getElementById("age-plus").addEventListener("click", function () {
    changeAge(1);
  });

  // Any typing or clicking inside the form re-runs every check.
  // (Events "bubble" up from the input to the form, so one listener covers all inputs.)
  form.addEventListener("input", checkEverything);
  form.addEventListener("change", checkEverything);

  // Button click or Enter key
  form.addEventListener("submit", function (event) {
    event.preventDefault();   // stop the browser from reloading the page
    if (!findButton.disabled) {
      showResult();
    }
  });

  // "Edit my answers" hides the result and scrolls back up
  document.getElementById("edit-answers").addEventListener("click", function () {
    document.getElementById("result").hidden = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  window.addEventListener("scroll", updateScrollBar);
  window.addEventListener("resize", updateScrollBar);

  // Run once when the page opens so every card starts in a proper state
  checkEverything();
  updateScrollBar();
})();

// ===== Page steps, center search and booking =====
(function () {
  // Map positions are approximate. Verify them and the phone numbers before launch.
  var CENTERS = [
    { id: "prc-cebu", name: "Philippine Red Cross – Cebu Chapter", address: "Osmeña Blvd, Cebu City", phone: "(032) 253 4611", type: "Red Cross", lat: 10.3095, lng: 123.8929 },
    { id: "doh-visayas", name: "DOH Subnational Blood Center for Visayas", address: "Osmeña Blvd, Cebu City", phone: "0994 859 8607", type: "Blood Center", lat: 10.3052, lng: 123.8934 },
    { id: "vsmmc", name: "Vicente Sotto Memorial Medical Center", address: "B. Rodriguez St, Cebu City", phone: "(032) 253 9891", type: "Hospital Blood Bank", lat: 10.3078, lng: 123.8913 },
    { id: "prc-mandaue", name: "Philippine Red Cross – Mandaue Blood Station", address: "Jagobiao, Mandaue City", phone: "", type: "Red Cross", lat: 10.3770, lng: 123.9580 },
    // Sample mobile drives
    { id: "sample-1", name: "Community Blood Donation Drive", address: "CTU Main Campus Gymnasium, Cebu City", phone: "", type: "Mobile Drive (sample)", lat: 10.2976, lng: 123.9064, date: "2026-12-19", times: ["8:00 AM", "10:00 AM", "1:00 PM"] },
    { id: "sample-2", name: "Barangay Blood Donation Day", address: "Liloan Municipal Gymnasium, Liloan", phone: "", type: "Mobile Drive (sample)", lat: 10.3990, lng: 123.9990, date: "2026-12-12", times: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"] }
  ];
  var CITIES = {
    "Cebu City": [10.3099, 123.8932], "Mandaue City": [10.3333, 123.9333], "Lapu-Lapu City": [10.3103, 123.9494],
    "Talisay City": [10.2447, 123.8494], "Consolacion": [10.3766, 123.9573], "Liloan": [10.3994, 123.9992],
    "Compostela": [10.4550, 124.0100], "Cordova": [10.2519, 123.9494], "Minglanilla": [10.2450, 123.7960],
    "Naga City": [10.2090, 123.7580], "Carcar City": [10.1070, 123.6400], "Danao City": [10.5200, 124.0270],
    "Toledo City": [10.3770, 123.6380], "Bogo City": [11.0510, 124.0050], "Argao": [9.8820, 123.6070]
  };
  var TIMES = ["8:00 AM", "10:00 AM", "1:00 PM", "3:00 PM"];

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  var me = getUser();

  // ---- dates ----
  function iso(d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function addDays(n) {
    var d = new Date();
    d.setDate(d.getDate() + n);
    return iso(d);
  }
  function fmtDate(s) {
    if (s === addDays(1)) return "Tomorrow";
    var p = s.split("-");
    return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  }
  function fullDate(s) {
    var p = s.split("-");
    return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  }

  // Past mobile drives are not shown
  var centers = CENTERS.filter(function (c) { return !c.date || c.date >= addDays(0); });

  var booking = null; // kept only until the page is closed or reloaded

  var step = 1;
  var chosen = null, date = "", time = "";
  var origin = CITIES["Cebu City"], originName = "Cebu City";
  var searched = false; // results stay hidden until Search is pressed
  var map, layer, markers = {};

  // ---- steps ----
  var HEADINGS = {
    1: ["Become a Lifesaver Today", "Check your eligibility in 60 seconds before booking a Cebu donation center."],
    2: ["Find a Donation Center", "Locate nearby blood banks and mobile drives in Cebu."],
    3: ["Schedule Your Donation", "Step 3 of 3 • Book your appointment to complete your blood donation."]
  };
  function updateSteps() {
    document.querySelectorAll(".dn-steps button").forEach(function (b) {
      var n = +b.dataset.go;
      b.disabled = n === 3 && !chosen && !booking;
      if (n === step) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    $("saved-bar").hidden = !booking || step === 3;
    if (booking) $("saved-text").textContent = "Your preview appointment: " + fullDate(booking.date) + ", " + booking.time + ".";
  }

  function go(n, quiet) {
    step = n;
    [1, 2, 3].forEach(function (i) { $("step-" + i).hidden = i !== n; });
    $("dn-title").textContent = HEADINGS[n][0];
    $("dn-sub").textContent = HEADINGS[n][1];
    updateSteps();
    if (n === 2) showMap();
    if (!quiet) {
      $("dn-title").focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  document.querySelectorAll("[data-go]").forEach(function (b) {
    b.addEventListener("click", function () {
      var n = +b.dataset.go;
      if (n === 3 && !chosen && booking) { showBooking(); return; }
      go(n);
    });
  });

  // ---- step 1: continue, whatever the answers are ----
  $("to-centers").addEventListener("click", function () { go(2); });

  // ---- step 2: find a center ----
  function distance(a, lat, lng) {
    var r = Math.PI / 180;
    var x = Math.pow(Math.sin((lat - a[0]) * r / 2), 2) +
      Math.cos(a[0] * r) * Math.cos(lat * r) * Math.pow(Math.sin((lng - a[1]) * r / 2), 2);
    return 12742 * Math.asin(Math.sqrt(x));
  }

  function nearby() {
    var max = +$("radius").value;
    return centers.map(function (c) { return { c: c, km: distance(origin, c.lat, c.lng) }; })
      .filter(function (x) { return x.km <= max; })
      .sort(function (a, b) { return a.km - b.km; });
  }

  function renderCenters() {
    var box = $("center-list");
    box.innerHTML = "";
    $("radius-out").textContent = $("radius").value + " km";

    // Nothing is shown until the person presses Search (or picks a city / uses GPS)
    if (!searched) {
      $("center-count").textContent = "Available Centers";
      $("map-note").textContent = "";
      box.appendChild(el("p", "dn-empty", "Type or pick your city, then press Search to see donation centers near you."));
      drawMap([]);
      return;
    }

    var list = nearby();
    $("center-count").textContent = "Available Centers (" + list.length + ")";
    $("map-note").textContent = "Showing within " + $("radius").value + " km of " + originName;

    list.forEach(function (x, i) {
      var c = x.c;
      var card = el("article", "dn-center" + (i === 0 ? " first" : ""));
      card.appendChild(el("span", "dn-rank", String(i + 1)));

      var main = el("div", "dn-center-main");
      main.appendChild(el("span", "dn-tag" + (c.date ? " drive" : ""), c.type));
      main.appendChild(el("h3", "", c.name));
      var line = el("p", "", c.address + " • ");
      line.appendChild(el("strong", "", x.km.toFixed(1) + " km away"));
      main.appendChild(line);
      if (c.date) main.appendChild(el("p", "", fullDate(c.date)));
      card.appendChild(main);

      var side = el("div", "dn-center-side");
      var btn = el("button", "dn-primary", "Book Slot");
      btn.type = "button";
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        pick(c);
      });
      side.appendChild(btn);
      if (c.phone) {
        var tel = el("a", "", c.phone);
        tel.href = "tel:" + c.phone.replace(/[^\d+]/g, "");
        tel.addEventListener("click", function (e) { e.stopPropagation(); });
        side.appendChild(tel);
      }
      card.appendChild(side);

      // Clicking the card shows the place on the map
      card.addEventListener("click", function () {
        if (map && markers[c.id]) {
          map.setView([c.lat, c.lng], 15);
          markers[c.id].openPopup();
        }
      });
      box.appendChild(card);
    });

    if (!list.length) box.appendChild(el("p", "dn-empty", "No centers within this distance. Try a larger search radius."));
    drawMap(list);
  }

  function showMap() {
    if (!window.L) {
      $("map").classList.add("off");
      $("map").textContent = "The map could not load. You can still book from the list.";
    } else if (!map) {
      map = L.map("map", { scrollWheelZoom: false }).setView(origin, 13);
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: "Tiles &copy; Esri and its data providers"
      }).addTo(map);
      map.attributionControl.setPrefix(false); // hides the "Leaflet" link and flag
      layer = L.layerGroup().addTo(map);
    }
    if (map) map.invalidateSize();
    renderCenters();
  }

  function drawMap(list) {
    if (!map) return;
    layer.clearLayers();
    markers = {};
    if (!searched) { map.setView(origin, 12); return; }
    var circle = L.circle(origin, { radius: $("radius").value * 1000, color: "#B71C1C", weight: 1.5, fillOpacity: .08 }).addTo(layer);
    list.forEach(function (x, i) {
      var icon = L.divIcon({ className: "dn-pin-wrap", html: '<div class="dn-pin"><span>' + (i + 1) + "</span></div>", iconSize: [32, 32], iconAnchor: [16, 38], popupAnchor: [0, -36] });
      markers[x.c.id] = L.marker([x.c.lat, x.c.lng], { icon: icon, title: x.c.name, zIndexOffset: -i * 10 }).bindPopup(el("strong", "", x.c.name)).addTo(layer);
    });
    map.fitBounds(circle.getBounds());
  }

  function searchError(text) {
    $("search-error").textContent = text;
    $("search-error").hidden = !text;
  }

  // ---- city search with a suggestion list (same as the Need Blood page) ----
  var cityInp = $("city"), suggest = $("city-suggest"), items = [], active = -1;

  function cityMatches(q) {
    q = q.toLowerCase();
    return Object.keys(CITIES).filter(function (n) { return n.toLowerCase().indexOf(q) !== -1; })
      .sort(function (a, b) {
        return (a.toLowerCase().indexOf(q) === 0 ? 0 : 1) - (b.toLowerCase().indexOf(q) === 0 ? 0 : 1);
      });
  }

  function closeSuggest() {
    suggest.hidden = true;
    suggest.innerHTML = "";
    items = []; active = -1;
    cityInp.setAttribute("aria-expanded", "false");
  }

  function drawSuggest() {
    suggest.innerHTML = "";
    items.forEach(function (name, i) {
      var li = el("li", i === active ? "on" : "", name);
      li.setAttribute("role", "option");
      li.addEventListener("mousedown", function (e) { e.preventDefault(); searchCity(name); });
      suggest.appendChild(li);
    });
    suggest.hidden = items.length === 0;
    cityInp.setAttribute("aria-expanded", items.length ? "true" : "false");
  }

  function searchCity(text) {
    var q = text.trim().toLowerCase().replace(/\s*city$/, "");
    closeSuggest();
    if (!q) { searchError("Type your city or municipality, or pick one from the list."); cityInp.focus(); return; }
    var found = Object.keys(CITIES).filter(function (n) {
      return n.toLowerCase().replace(/\s*city$/, "").indexOf(q) === 0;
    })[0];
    if (!found) { searchError("We couldn't find that place. Pick a Cebu city or municipality from the list."); return; }
    searchError("");
    cityInp.value = originName = found;
    origin = CITIES[found];
    searched = true;
    renderCenters();
  }

  function openList() {
    searchError("");
    items = cityMatches(cityInp.value.trim()).slice(0, 15);
    active = -1;
    drawSuggest();
  }

  cityInp.addEventListener("input", openList);
  cityInp.addEventListener("focus", function () { cityInp.select(); openList(); });
  cityInp.addEventListener("blur", function () { setTimeout(closeSuggest, 150); });
  cityInp.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!items.length) return;
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      drawSuggest();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && items[active]) searchCity(items[active]); else searchCity(cityInp.value);
    } else if (e.key === "Escape") {
      closeSuggest();
    }
  });

  $("search-form").addEventListener("submit", function (e) {
    e.preventDefault();
    searchCity(cityInp.value);
  });
  $("radius").addEventListener("input", renderCenters);
  $("blood").addEventListener("change", updatePass);

  $("gps").addEventListener("click", function () {
    if (!navigator.geolocation) { searchError("GPS is not available in this browser."); return; }
    searchError("");
    navigator.geolocation.getCurrentPosition(function (p) {
      origin = [p.coords.latitude, p.coords.longitude];
      originName = "your location";
      cityInp.value = "My location";
      searched = true;
      renderCenters();
    }, function () {
      searchError("We couldn't get your location. Allow location access or search by city.");
    }, { timeout: 10000 });
  });

  // ---- step 3: schedule ----
  function pills(box, values, current, label, choose) {
    box.innerHTML = "";
    values.forEach(function (v) {
      var b = el("button", "", label(v));
      b.type = "button";
      b.setAttribute("aria-pressed", String(v === current));
      b.addEventListener("click", function () {
        choose(v);
        pills(box, values, v, label, choose);
        updatePass();
      });
      box.appendChild(b);
    });
  }

  function pick(c) {
    // Booking another place replaces the saved appointment only after Confirm
    chosen = c;
    var dates = c.date ? [c.date] : [addDays(1), addDays(2), addDays(3)];
    var times = c.times || TIMES;
    date = dates[0];
    time = times[0];
    $("place-name").textContent = c.name;
    $("place-address").textContent = c.address;
    pills($("date-pills"), dates, date, fmtDate, function (v) { date = v; });
    pills($("time-pills"), times, time, String, function (v) { time = v; });
    $("book-form").hidden = false;
    $("pass-actions").hidden = true;
    updatePass();
    go(3);
  }

  // Shows the draft while typing, or the saved appointment
  function updatePass(saved) {
    var s = saved && saved.ref ? saved : null;
    $("p-name").textContent = s ? s.name : ($("f-name").value.trim() || "Your Name (Draft)");
    $("p-blood").textContent = (s ? s.blood : $("blood").value) || "Not yet known";
    $("p-center").textContent = s ? s.center : (chosen ? chosen.name : "");
    $("p-when").textContent = s ? fullDate(s.date) + ", " + s.time : (date ? fullDate(date) + ", " + time : "");
    $("p-ref").textContent = s ? s.ref : "Pending";
    $("p-foot").textContent = s ? "Preview only: no booking was sent. Final eligibility is decided at medical screening." : "Draft pass. Confirm your appointment to save it.";
  }
  $("f-name").addEventListener("input", updatePass);
  $("book-form").addEventListener("input", function () { $("book-error").hidden = true; });

  function showBooking() {
    $("book-form").hidden = true;
    $("pass-actions").hidden = false;
    updatePass(booking);
    go(3);
    $("dn-title").textContent = "Your Donor Pass";
    $("dn-sub").textContent = "Preview only. Contact the donation site to arrange your visit.";
  }
  $("saved-view").addEventListener("click", showBooking);

  $("book-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("f-name").value.trim();
    var email = $("f-email").value.trim();
    var phone = $("f-phone").value.replace(/[\s-]/g, "");
    var error = "";
    if (name.length < 2) error = "Please enter your full name.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) error = "Please enter a valid email address.";
    else if (!/^(09|\+639)\d{9}$/.test(phone)) error = "Please enter a valid mobile number, such as 09171234567.";
    $("book-error").textContent = error;
    $("book-error").hidden = !error;
    if (error) return;

    booking = {
      ref: "AD-" + Date.now().toString(36).slice(-6).toUpperCase(),
      name: name, blood: $("blood").value, center: chosen.name, date: date, time: time
    };
    chosen = null;
    showBooking();
    showToast("Preview pass created");
  });

  $("print-pass").addEventListener("click", function () { window.print(); });

  // ---- cancel popup ----
  var modal = $("confirm-modal");
  function closeModal() { modal.classList.remove("open"); }
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  modal.querySelectorAll(".modal-x, .modal-cancel").forEach(function (b) { b.addEventListener("click", closeModal); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  $("cancel-booking").addEventListener("click", function () {
    $("confirm-text").textContent = "Cancel your donation appointment?";
    $("confirm-yes").textContent = "Yes, cancel";
    modal.classList.add("open");
  });
  $("confirm-yes").addEventListener("click", function () {
    closeModal();
    booking = null;
    chosen = null;
    go(2);
    showToast("Appointment cancelled");
  });

  // Fill in what we already know about the signed-in user
  if (me) {
    $("f-name").value = me.name || me.fullName || "";
    $("f-email").value = me.email || "";
    $("f-phone").value = me.phone || me.mobile || "";
  }

  go(1, true);
})();