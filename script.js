"use strict";

/* =========================================
   REWARDPOP - FRONTEND DEMO APPLICATION
   Points are local demo points, not money.
========================================= */

const $ = (id) => document.getElementById(id);

let coins = Number(localStorage.getItem("rp_coins")) || 0;

let transactions = [];

try {
  transactions = JSON.parse(
    localStorage.getItem("rp_transactions") || "[]"
  );

  if (!Array.isArray(transactions)) {
    transactions = [];
  }
} catch (error) {
  transactions = [];
}

let userName = localStorage.getItem("rp_name") || "Guest";

let quizAnswer = 0;
let quizAnswered = false;

/* =========================================
   ACTIVITY DATA
========================================= */

const offerData = [
  {
    icon: "🧮",
    title: "Math Quiz",
    desc: "Answer maths questions correctly.",
    reward: "10 points",
    type: "Quiz"
  },
  {
    icon: "📅",
    title: "Daily Check-in",
    desc: "Complete your daily learning check-in.",
    reward: "5 points",
    type: "Daily"
  },
  {
    icon: "🧩",
    title: "Brain Practice",
    desc: "Try educational puzzle activities.",
    reward: "Coming soon",
    type: "Quiz"
  },
  {
    icon: "📲",
    title: "Partner Offers",
    desc: "Verified partner offers may appear here.",
    reward: "Unavailable",
    type: "Partner"
  },
  {
    icon: "🎁",
    title: "Daily Challenge",
    desc: "Complete a new challenge each day.",
    reward: "Coming soon",
    type: "Daily"
  }
];

/* =========================================
   SAVE LOCAL DEMO DATA
========================================= */

function saveData() {
  localStorage.setItem("rp_coins", String(coins));

  localStorage.setItem(
    "rp_transactions",
    JSON.stringify(transactions)
  );
}

/* =========================================
   UPDATE BALANCES AND PROFILE
========================================= */

function updateBalances() {
  const formattedCoins = coins.toLocaleString();

  $("headerCoins").textContent = formattedCoins;
  $("homeCoins").textContent = formattedCoins;
  $("walletCoins").textContent = formattedCoins;

  $("walletActivities").textContent = transactions.length;

  $("welcomeName").textContent = userName;
  $("profileName").textContent = userName;
}

/* =========================================
   TOAST MESSAGE
========================================= */

function showToast(message) {
  const toast = $("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.rewardPopToastTimer);

  window.rewardPopToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

/* =========================================
   ADD LOCAL DEMO POINTS
========================================= */

function addDemoPoints(amount, reason) {
  if (!Number.isInteger(amount) || amount <= 0) {
    return;
  }

  coins += amount;

  transactions.unshift({
    amount: amount,
    reason: reason,
    date: new Date().toLocaleString()
  });

  transactions = transactions.slice(0, 100);

  saveData();
  updateBalances();
  renderTransactions();
}

/* =========================================
   TRANSACTION HISTORY
========================================= */

function renderTransactions() {
  const box = $("transactions");

  box.replaceChildren();

  if (transactions.length === 0) {
    const empty = document.createElement("p");

    empty.className = "muted small";

    empty.textContent =
      "No transactions yet. Complete a practice activity to begin.";

    box.appendChild(empty);

    return;
  }

  transactions.forEach((item) => {
    const row = document.createElement("div");

    row.className = "transaction";

    const left = document.createElement("div");

    const title = document.createElement("strong");

    title.textContent = item.reason || "Activity";

    const date = document.createElement("small");

    date.textContent = item.date || "";

    left.append(title, date);

    const amount = document.createElement("b");

    amount.textContent = `+${Number(item.amount) || 0} 🪙`;

    row.append(left, amount);

    box.appendChild(row);
  });
}

/* =========================================
   OFFER CARD
========================================= */

function makeOfferCard(item) {
  const card = document.createElement("article");

  card.className = "offer-card";

  const icon = document.createElement("div");

  icon.className = "offer-icon";
  icon.textContent = item.icon;

  const details = document.createElement("div");

  details.className = "offer-details";

  const title = document.createElement("b");

  title.textContent = item.title;

  const description = document.createElement("p");

  description.textContent = item.desc;

  details.append(title, description);

  const reward = document.createElement("span");

  reward.className = "offer-reward";
  reward.textContent = item.reward;

  card.append(icon, details, reward);

  return card;
}

/* =========================================
   RENDER HOME AND EARN ACTIVITIES
========================================= */

function renderOffers() {
  const home = $("homeOffers");
  const earn = $("earnOffers");

  home.replaceChildren();
  earn.replaceChildren();

  offerData.slice(0, 3).forEach((item) => {
    home.appendChild(makeOfferCard(item));
  });

  renderFilteredOffers("All");
}

function renderFilteredOffers(filter) {
  const box = $("earnOffers");

  box.replaceChildren();

  const filtered = offerData.filter((item) => {
    return filter === "All" || item.type === filter;
  });

  filtered.forEach((item) => {
    const card = makeOfferCard(item);

    if (item.title === "Math Quiz") {
      const button = document.createElement("button");

      button.className = "primary-button";
      button.textContent = "Start";

      button.addEventListener("click", () => {
        navigate("Games");
        startQuiz();
      });

      card.appendChild(button);
    }

    if (item.title === "Daily Check-in") {
      const button = document.createElement("button");

      button.className = "primary-button";
      button.textContent = "Open";

      button.addEventListener("click", claimCheckin);

      card.appendChild(button);
    }

    box.appendChild(card);
  });
}

/* =========================================
   PAGE NAVIGATION
========================================= */

function navigate(page) {
  document.querySelectorAll(".page").forEach((section) => {
    section.classList.remove("active");
  });

  const pageMap = {
    "Home": "homePage",
    "Earn": "earnPage",
    "Games": "gamesPage",
    "Wallet": "walletPage",
    "Profile": "profilePage"
  };

  if (pageMap[page]) {
    $(pageMap[page]).classList.add("active");
  } else {
    $("extraPage").classList.add("active");

    renderExtraPage(page);
  }

  const navPage = pageMap[page] ? page : "Profile";

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.nav === navPage
    );
  });

  updateBalances();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

/* =========================================
   EXTRA PAGES
========================================= */

function renderExtraPage(page) {
  $("extraTitle").textContent = page;

  const descriptions = {
    "Daily Tasks":
      "Complete available daily learning activities.",

    "Daily Spin":
      "A free practice spin with demo points only.",

    "Refer & Earn":
      "Referral features will be connected after backend development.",

    "Coupon Code":
      "Promotional coupon features are not active yet.",

    "Settings":
      "Manage your local app preferences.",

    "Help & Support":
      "Support centre will be added in a later phase."
  };

  $("extraDescription").textContent =
    descriptions[page] ||
    "This section is planned for a future update.";

  const area = $("extraContent");

  area.replaceChildren();

  const panel = document.createElement("div");

  panel.className = "task-panel";

  const heading = document.createElement("h3");

  const paragraph = document.createElement("p");

  if (page === "Daily Tasks") {
    heading.textContent = "Daily Check-in";

    paragraph.textContent =
      "Complete your daily check-in to collect 5 demo points.";

    const button = document.createElement("button");

    button.className = "primary-button";
    button.textContent = "Claim check-in";

    button.addEventListener("click", claimCheckin);

    panel.append(heading, paragraph, button);

  } else if (page === "Daily Spin") {
    heading.textContent = "🎡 Free Daily Spin";

    paragraph.textContent =
      "Try once per day. This is a local demo feature, not a cash prize.";

    const button = document.createElement("button");

    button.className = "primary-button";
    button.textContent = "Spin now";

    button.addEventListener("click", spinDemo);

    panel.append(heading, paragraph, button);

  } else if (page === "Refer & Earn") {
    heading.textContent = "Invite friends";

    paragraph.textContent =
      "A referral code and verified referral tracking will be added after backend integration.";

    const message = document.createElement("p");

    message.className = "tag";
    message.textContent = "Referral system coming soon";

    panel.append(heading, paragraph, message);

  } else if (page === "Coupon Code") {
    heading.textContent = "Enter a coupon code";

    paragraph.textContent =
      "Coupon redemption is not active in this version.";

    const input = document.createElement("input");

    input.className = "text-input";
    input.placeholder = "Enter coupon code";
    input.maxLength = 30;

    const button = document.createElement("button");

    button.className = "primary-button";
    button.style.marginTop = "10px";
    button.textContent = "Check code";

    button.addEventListener("click", () => {
      showToast("Coupon service is not connected yet.");
    });

    panel.append(heading, paragraph, input, button);

  } else {
    heading.textContent = page;

    paragraph.textContent =
      "This feature will be connected in a future development phase.";

    panel.append(heading, paragraph);
  }

  area.appendChild(panel);
}

/* =========================================
   DAILY CHECK-IN
========================================= */

function claimCheckin() {
  const today = new Date().toLocaleDateString();

  const lastClaim = localStorage.getItem("rp_checkin");

  if (lastClaim === today) {
    showToast("Today's check-in is already completed.");
    return;
  }

  localStorage.setItem("rp_checkin", today);

  addDemoPoints(5, "Daily Check-in");

  showToast("5 demo points added!");

  $("homeCheckin").textContent = "Completed";
  $("homeCheckin").disabled = true;
}

/* =========================================
   DAILY DEMO SPIN
========================================= */

function spinDemo() {
  const today = new Date().toLocaleDateString();

  if (localStorage.getItem("rp_spin") === today) {
    showToast("You have already used today's spin.");
    return;
  }

  localStorage.setItem("rp_spin", today);

  const rewards = [2, 5, 10, 15];

  const reward =
    rewards[Math.floor(Math.random() * rewards.length)];

  addDemoPoints(reward, "Daily Spin");

  showToast(`You got ${reward} demo points!`);
}

/* =========================================
   MATH QUIZ
========================================= */

function startQuiz() {
  navigate("Games");

  const area = $("quizArea");

  area.replaceChildren();

  const panel = document.createElement("div");

  panel.className = "task-panel";

  const heading = document.createElement("h3");

  heading.textContent = "Quick Math Quiz";

  const question = document.createElement("h2");

  question.style.fontSize = "27px";
  question.style.textAlign = "center";

  const input = document.createElement("input");

  input.className = "text-input";
  input.type = "number";
  input.inputMode = "numeric";
  input.placeholder = "Your answer";

  const message = document.createElement("p");

  message.className = "muted small";

  const check = document.createElement("button");

  check.className = "primary-button";
  check.style.width = "100%";
  check.textContent = "Check Answer";

  const next = document.createElement("button");

  next.className = "outline-button";
  next.style.width = "100%";
  next.style.marginTop = "10px";
  next.textContent = "Next Question";
  next.hidden = true;

  let a;
  let b;
  let operation;

  function newQuestion() {
    a = Math.floor(Math.random() * 15) + 1;

    b = Math.floor(Math.random() * 15) + 1;

    operation = Math.random() > 0.5 ? "+" : "×";

    quizAnswer =
      operation === "+" ? a + b : a * b;

    question.textContent = `${a} ${operation} ${b} = ?`;

    input.value = "";
    input.disabled = false;

    check.hidden = false;
    next.hidden = true;

    message.textContent =
      "Correct answers earn 10 local demo points.";

    message.style.color = "";

    quizAnswered = false;
  }

  check.addEventListener("click", () => {
    if (quizAnswered) {
      return;
    }

    if (input.value.trim() === "") {
      showToast("Enter your answer first.");
      return;
    }

    quizAnswered = true;

    input.disabled = true;
    check.hidden = true;
    next.hidden = false;

    if (Number(input.value) === quizAnswer) {
      addDemoPoints(10, "Math Quiz");

      message.textContent =
        "Correct! You received 10 demo points.";

      message.style.color = "var(--green)";

    } else {
      message.textContent =
        `Correct answer: ${quizAnswer}. Try the next one!`;

      message.style.color = "var(--purple)";
    }
  });

  next.addEventListener("click", newQuestion);

  panel.append(
    heading,
    question,
    input,
    check,
    message,
    next
  );

  area.appendChild(panel);

  newQuestion();
}

/* =========================================
   LOGIN / SIGNUP SCREEN CONTROL
========================================= */

function showAuthView(view) {
  const forms = {
    login: $("loginForm"),
    signup: $("signupForm"),
    reset: $("resetForm")
  };

  Object.entries(forms).forEach(([key, form]) => {
    form.hidden = key !== view;
  });

  $("showLoginTab").classList.toggle(
    "active",
    view === "login"
  );

  $("showSignupTab").classList.toggle(
    "active",
    view === "signup"
  );

  $("showLoginTab").hidden = view === "reset";
  $("showSignupTab").hidden = view === "reset";
}

/* =========================================
   SHOW / HIDE PASSWORD
========================================= */

function togglePassword(id, button) {
  const field = $(id);

  const show = field.type === "password";

  field.type = show ? "text" : "password";

  button.textContent = show ? "Hide" : "Show";
}

/* =========================================
   OPEN DEMO APPLICATION
========================================= */

function openRewardApp(name) {
  if (name) {
    userName = name;

    localStorage.setItem("rp_name", name);
  }

  sessionStorage.setItem("rp_demo_session", "1");

  $("authScreen").hidden = true;
  $("rewardApp").hidden = false;

  initialize();
}

/* =========================================
   GUEST MODE
========================================= */

function continueAsGuest() {
  openRewardApp("Guest");

  showToast("Guest mode · demo only");
}

/* =========================================
   LOGIN FORM
========================================= */

$("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const email = $("loginEmail").value.trim();

  const password = $("loginPassword").value;

  if (!email || password.length < 6) {
    showToast(
      "Enter a valid email and password (6+ characters)."
    );

    return;
  }

  openRewardApp(
    email.split("@")[0].slice(0, 24) || "User"
  );

  showToast(
    "Demo login opened. Firebase is not connected."
  );
});

/* =========================================
   SIGNUP FORM
========================================= */

$("signupForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const name = $("signupName").value.trim();

  const email = $("signupEmail").value.trim();

  const password = $("signupPassword").value;

  const confirm = $("signupConfirm").value;

  if (!name || !email) {
    showToast("Please complete all fields.");
    return;
  }

  if (password.length < 6) {
    showToast(
      "Password must be at least 6 characters."
    );

    return;
  }

  if (password !== confirm) {
    showToast("Passwords do not match.");
    return;
  }

  /*
    This is only a local demo.
    Passwords are intentionally not saved.
  */

  openRewardApp(name);

  showToast(
    "Demo profile created on this device only."
  );
});

/* =========================================
   FORGOT PASSWORD FORM
========================================= */

$("resetForm").addEventListener("submit", (event) => {
  event.preventDefault();

  showToast(
    "Password reset will work after Firebase setup."
  );
});

/* =========================================
   EARN PAGE FILTERS
========================================= */

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    renderFilteredOffers(button.dataset.filter);
  });
});

/* =========================================
   SAVE PROFILE NAME
========================================= */

$("saveName").addEventListener("click", () => {
  const value = $("nameInput").value.trim();

  if (!value) {
    showToast("Please enter a display name.");
    return;
  }

  userName = value;

  localStorage.setItem("rp_name", userName);

  updateBalances();

  showToast("Profile saved on this device.");
});

/* =========================================
   HOME CHECK-IN BUTTON
========================================= */

$("homeCheckin").addEventListener("click", claimCheckin);

/* =========================================
   LOGOUT BUTTON
========================================= */

function addLogoutButton() {
  if ($("signOutButton")) {
    return;
  }

  const signOut = document.createElement("button");

  signOut.id = "signOutButton";

  signOut.className = "outline-button";

  signOut.style.width = "100%";
  signOut.style.marginTop = "14px";

  signOut.textContent = "Log out";

  signOut.addEventListener("click", () => {
    sessionStorage.removeItem("rp_demo_session");

    $("rewardApp").hidden = true;
    $("authScreen").hidden = false;

    showAuthView("login");

    showToast("Logged out of this demo session.");
  });

  $("profilePage").appendChild(signOut);
}

/* =========================================
   INITIALIZE APPLICATION
========================================= */

function initialize() {
  $("nameInput").value = userName;

  addLogoutButton();

  const today = new Date().toLocaleDateString();

  if (localStorage.getItem("rp_checkin") === today) {
    $("homeCheckin").textContent = "Completed";

    $("homeCheckin").disabled = true;
  } else {
    $("homeCheckin").textContent = "Check in";

    $("homeCheckin").disabled = false;
  }

  updateBalances();

  renderOffers();

  renderTransactions();
}

/* =========================================
   APP STARTUP
========================================= */

if (
  sessionStorage.getItem("rp_demo_session") === "1"
) {
  $("authScreen").hidden = true;

  $("rewardApp").hidden = false;

  initialize();

} else {
  $("authScreen").hidden = false;

  $("rewardApp").hidden = true;

  showAuthView("login");
        }
