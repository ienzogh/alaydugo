// Log In / Register / Forgot password page (auth.html)

// Built-in accounts (placeholders until there is a database)
var ACCOUNTS = [
  { email: "user@gmail.com", password: "user123", role: "user", name: "User" }
];

// Accounts created on the Register form are kept in this browser only (no database yet)
function getSavedAccounts() {
  try { return JSON.parse(localStorage.getItem("alaydugo_accounts")) || []; } catch (err) { return []; }
}

// After logging in or registering, go back to the page the person came from
function returnPage() {
  var page = "";
  try { page = sessionStorage.getItem("alaydugo_return") || ""; } catch (err) {}
  return /^[\w-]+\.html$/.test(page) ? page : "donate.html";
}

// Switch between Log In, Register and Forgot Password using the page link (#login, #register, #forgot)
var views = ["login", "register", "forgot"];
var titles = { login: "Log In", register: "Create Account", forgot: "Forgot Password" };

function showView() {
  var name = window.location.hash.replace("#", "");
  if (views.indexOf(name) === -1) name = "login";

  views.forEach(function (v) {
    document.getElementById("view-" + v).hidden = v !== name;
  });
  document.title = titles[name] + " – AlayDugo";
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", showView);
showView();

// Address: City/Municipality > Barangay (a hardcoded sample list, not every place in Cebu)
var ADDRESSES = {
  "Cebu City": ["Apas", "Banilad", "Capitol Site", "Guadalupe", "Lahug", "Mabolo", "Talamban", "Tisa"],
  "Consolacion": ["Cansaga", "Casili", "Jugan", "Nangka", "Pitogo", "Tayud"],
  "Lapu-Lapu City": ["Basak", "Gun-ob", "Mactan", "Marigondon", "Pajo", "Pusok"],
  "Liloan": ["Catarman", "Cotcot", "Jubay", "Poblacion", "Tayud", "Yati"],
  "Mandaue City": ["Alang-Alang", "Bakilid", "Banilad", "Centro", "Subangdaku", "Tipolo"],
  "Minglanilla": ["Calajo-an", "Linao", "Pakigne", "Tulay", "Tunghaan", "Tungkop"],
  "Talisay City": ["Bulacao", "Lawaan I", "Poblacion", "San Roque", "Tabunok"]
};

var citySel = document.getElementById("reg-city");
var barangaySel = document.getElementById("reg-barangay");

function addOptions(select, names) {
  names.forEach(function (name) {
    var o = document.createElement("option");
    o.value = name;
    o.textContent = name;
    select.appendChild(o);
  });
}

addOptions(citySel, Object.keys(ADDRESSES));

citySel.addEventListener("change", function () {
  barangaySel.length = 1; // keep only "Select barangay"
  barangaySel.disabled = !citySel.value;
  if (citySel.value) addOptions(barangaySel, ADDRESSES[citySel.value]);
});

// Consent checkbox: hide the error once it is ticked
var consent = document.getElementById("reg-consent");
var consentError = document.getElementById("consent-error");

consent.addEventListener("change", function () {
  if (consent.checked) consentError.hidden = true;
});

document.querySelectorAll(".auth-card form").forEach(function (form) {
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // Log in (only the built-in accounts work until there is a database)
    if (form.id === "form-login") {
      var who = document.getElementById("login-email").value.trim().toLowerCase();
      var pass = document.getElementById("login-password").value;
      var account = ACCOUNTS.concat(getSavedAccounts()).filter(function (a) {
        return a.email === who && a.password === pass;
      })[0];

      if (account) {
        try {
          localStorage.removeItem("alaydugo_elig"); localStorage.removeItem("alaydugo_search");
          localStorage.setItem("alaydugo_user", JSON.stringify({ role: account.role, name: account.name, email: account.email }));
        } catch (err) {}
        goTo(returnPage());
      } else {
        document.getElementById("login-error").hidden = false;
      }
      return;
    }

    // Register
    if (form.id === "form-register") {
      var regError = document.getElementById("register-error");
      regError.hidden = true;

      // Do not continue creating the account without consent
      if (!consent.checked) {
        consentError.hidden = false;
        consent.focus();
        return;
      }

      var email = document.getElementById("reg-email").value.trim().toLowerCase();
      var password = document.getElementById("reg-password").value;

      // Password rule: 8+ characters with upper-case, lower-case and a number
      if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
        regError.textContent = "Password needs 8+ characters with upper-case, lower-case and a number.";
        regError.hidden = false;
        document.getElementById("reg-password").focus();
        return;
      }
      if (password !== document.getElementById("reg-confirm").value) {
        regError.textContent = "The two passwords do not match.";
        regError.hidden = false;
        document.getElementById("reg-confirm").focus();
        return;
      }
      var saved = getSavedAccounts();
      if (ACCOUNTS.concat(saved).some(function (a) { return a.email === email; })) {
        regError.textContent = "That email is already registered. Please log in instead.";
        regError.hidden = false;
        return;
      }

      var name = document.getElementById("reg-name").value.trim();
      saved.push({ email: email, password: password, role: "user", name: name });
      try {
        localStorage.setItem("alaydugo_accounts", JSON.stringify(saved));
        localStorage.removeItem("alaydugo_elig"); localStorage.removeItem("alaydugo_search");
        localStorage.setItem("alaydugo_user", JSON.stringify({ role: "user", name: name, email: email }));
      } catch (err) {}
      goTo(returnPage());
      return;
    }

    // Forgot password (no email is sent yet, so just confirm on screen)
    if (form.id === "form-forgot") {
      document.getElementById("forgot-done").hidden = false;
    }
  });
});