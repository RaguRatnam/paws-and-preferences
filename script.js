const TOTAL_CATS = 10;

const cardContainer = document.getElementById("card-container");
const progress = document.getElementById("progress");
const desktopControls = document.getElementById("desktopControls");
const likeBtn = document.getElementById("likeBtn");
const dislikeBtn = document.getElementById("dislikeBtn");

let currentIndex = 0;
let likedCats = [];
let startX = 0;
let currentX = 0;
let isDragging = false;

function createCard() {
  const card = document.createElement("div");
  card.className = "card";

  const img = document.createElement("img");
  const imgUrl = `https://cataas.com/cat?${Math.random()}`;
  img.src = imgUrl;

  card.appendChild(img);
  addSwipeListeners(card, imgUrl);

  return card;
}

function loadNextCard() {
  if (currentIndex >= TOTAL_CATS) {
    showSummary();
    return;
  }

  progress.textContent = `${currentIndex + 1} / ${TOTAL_CATS}`;
  cardContainer.innerHTML = "";
  cardContainer.appendChild(createCard());
}

function addSwipeListeners(card, imgUrl) {
  const onStart = (x) => {
    startX = x;
    isDragging = true;
    card.style.transition = "none";
  };

  const onMove = (x) => {
    if (!isDragging) return;
    currentX = x - startX;
    card.style.transform = `translateX(${currentX}px) rotate(${currentX * 0.05}deg)`;

    card.classList.remove("like", "nope");
    if (currentX > 40) card.classList.add("like");
    if (currentX < -40) card.classList.add("nope");
  };

  const onEnd = () => {
    if (!isDragging) return;
    isDragging = false;

    if (currentX > 100) swipeRight(card, imgUrl);
    else if (currentX < -100) swipeLeft(card);
    else {
      card.style.transition = "transform 0.3s";
      card.style.transform = "translateX(0)";
      card.classList.remove("like", "nope");
    }

    currentX = 0;
  };

  card.addEventListener("touchstart", e => onStart(e.touches[0].clientX));
  card.addEventListener("touchmove", e => onMove(e.touches[0].clientX));
  card.addEventListener("touchend", onEnd);

  card.addEventListener("mousedown", e => onStart(e.clientX));
  window.addEventListener("mousemove", e => onMove(e.clientX));
  window.addEventListener("mouseup", onEnd);
}

function swipeRight(card, imgUrl) {
  likedCats.push(imgUrl);
  animateCard(card, 120, 20);
}

function swipeLeft(card) {
  animateCard(card, -120, -20);
}

function animateCard(card, x, r) {
  card.style.transition = "transform 0.4s";
  card.style.transform = `translateX(${x}vw) rotate(${r}deg)`;

  setTimeout(() => {
    currentIndex++;
    loadNextCard();
  }, 300);
}

function showSummary() {
  progress.textContent = "";
  desktopControls.classList.add("hidden");

  cardContainer.innerHTML = `
    <div class="summary">
      <h2>😻 You liked ${likedCats.length} / ${TOTAL_CATS} cats</h2>
      <div class="liked-grid">
        ${likedCats.map(src => `<img src="${src}" />`).join("")}
      </div>
      <button class="restart-btn" id="restartBtn">🔁 Restart</button>
    </div>
  `;

  document.getElementById("restartBtn").addEventListener("click", restartApp);
}

function restartApp() {
  currentIndex = 0;
  likedCats = [];
  desktopControls.classList.remove("hidden");
  loadNextCard();
}

/* BUTTONS */
likeBtn.addEventListener("click", () => {
  const card = document.querySelector(".card");
  if (!card) return;
  card.classList.add("like");
  setTimeout(() => swipeRight(card, card.querySelector("img").src), 150);
});

dislikeBtn.addEventListener("click", () => {
  const card = document.querySelector(".card");
  if (!card) return;
  card.classList.add("nope");
  setTimeout(() => swipeLeft(card), 150);
});

loadNextCard();
