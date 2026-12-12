// =======================================================
// If-Then Machine - Beginner-Friendly Game Script
// =======================================================

// 1. All 6 IF-THEN Game Levels
const LEVELS = [
  {
    conditionImg: "assets/images/cond-sunny.svg",
    conditionText: "Milo is going outside and it's Sunny!",
    options: [
      { id: "cap", img: "assets/images/opt-cap.svg", label: "Sun cap", correct: true },
      { id: "umbrella", img: "assets/images/opt-umbrella.svg", label: "Umbrella", correct: false }
    ]
  },
  {
    conditionImg: "assets/images/cond-morning.svg",
    conditionText: "Sofia is hungry, and it's Morning!",
    options: [
      { id: "pizza", img: "assets/images/opt-pizza.svg", label: "Pizza slice", correct: false },
      { id: "bowl", img: "assets/images/opt-bowl.svg", label: "Breakfast bowl", correct: true }
    ]
  },
  {
    conditionImg: "assets/images/cond-traffic-green.svg",
    conditionText: "Leo sees a Green Traffic Light!",
    options: [
      { id: "walk", img: "assets/images/opt-walk-green.svg", label: "Walk on crosswalk", correct: true },
      { id: "stop", img: "assets/images/opt-stop-red.svg", label: "Red stop figure", correct: false }
    ]
  },
  {
    conditionImg: "assets/images/cond-thirsty.svg",
    conditionText: "Lily's plant is thirsty!",
    options: [
      { id: "plant", img: "assets/images/opt-plant-pot.svg", label: "Thirsty plant", correct: false },
      { id: "watering-can", img: "assets/images/opt-watering-can.svg", label: "Watering can", correct: true }
    ]
  },
  {
    conditionImg: "assets/images/cond-toothbrush.svg",
    conditionText: "Sam brushed his teeth for Bedtime!",
    options: [
      { id: "blocks", img: "assets/images/opt-blocks.svg", label: "Toy blocks", correct: false },
      { id: "bed", img: "assets/images/opt-bed.svg", label: "Go to bed", correct: true }
    ]
  },
  {
    conditionImg: "assets/images/cond-check.svg",
    conditionText: "The computer says YES, 8 > 5!",
    options: [
      { id: "ab-down", img: "assets/images/opt-ab-down.svg", label: "Letters down", correct: false },
      { id: "12-up", img: "assets/images/opt-12-up.svg", label: "Numbers up", correct: true }
    ]
  }
];

// 2. Game Settings and State
const TOTAL_TIME_SECONDS = 300; // 5 minutes
let currentLevel = 0;
let score = 100;
let timeLeft = TOTAL_TIME_SECONDS;
let timerId = null;
let splashTimerId = null;
let feedbackTimerId = null;
let isMuted = false;
let isLocked = false;
let isPaused = false;
let draggedOptionId = null;
let audioCtx = null;

// 3. Page Elements
const cardView = document.getElementById("cardView");
const splashView = document.getElementById("splashView");
const gameView = document.getElementById("gameView");

const launchCard = document.getElementById("launchCard");
const btnHome = document.getElementById("btnHome");
const btnSound = document.getElementById("btnSound");
const iconSoundOn = document.getElementById("iconSoundOn");
const iconSoundOff = document.getElementById("iconSoundOff");
const btnReset = document.getElementById("btnReset");
const btnFullscreen = document.getElementById("btnFullscreen");
const btnHelp = document.getElementById("btnHelp");

const timerDisplay = document.getElementById("timerDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const conditionImg = document.getElementById("conditionImg");
const conditionText = document.getElementById("conditionText");
const miniConditionImg = document.getElementById("miniConditionImg");
const dropZone = document.getElementById("dropZone");
const robotImg = document.getElementById("robotImg");
const optionsContainer = document.getElementById("optionsContainer");

const timeoutModal = document.getElementById("timeoutModal");
const btnTimeoutRetry = document.getElementById("btnTimeoutRetry");
const successModal = document.getElementById("successModal");
const confettiLayer = document.getElementById("confettiLayer");
const finalScore = document.getElementById("finalScore");
const finalTiming = document.getElementById("finalTiming");
const btnSuccessSpeak = document.getElementById("btnSuccessSpeak");
const btnSuccessReplay = document.getElementById("btnSuccessReplay");
const helpModal = document.getElementById("helpModal");
const btnCloseHelp = document.getElementById("btnCloseHelp");
const btnGoLevel2 = document.getElementById("btnGoLevel2");

// Level 2 Elements and State
const level2View = document.getElementById("level2View");
const btnL2Home = document.getElementById("btnL2Home");
const btnL2Sound = document.getElementById("btnL2Sound");
const l2IconSoundOn = document.getElementById("l2IconSoundOn");
const l2IconSoundOff = document.getElementById("l2IconSoundOff");
const btnL2Reset = document.getElementById("btnL2Reset");
const l2ScoreDisplay = document.getElementById("l2ScoreDisplay");
const l2ProgressText = document.getElementById("l2ProgressText");
const l2ProgressBar = document.getElementById("l2ProgressBar");
const puzzleBoard = document.getElementById("puzzleBoard");
const completedRobotImg = document.getElementById("completedRobotImg");
const puzzleTray = document.getElementById("puzzleTray");
const l2SuccessModal = document.getElementById("l2SuccessModal");
const l2ConfettiLayer = document.getElementById("l2ConfettiLayer");
const l2FinalScore = document.getElementById("l2FinalScore");
const btnPlayAgain = document.getElementById("btnPlayAgain");

let level2Unlocked = false;
let level1FinalScore = 0;
let l2Score = 0;
let l2PlacedCount = 0;
let draggedPieceIndex = null;
let selectedPieceIndex = null;

// 4. Simple Sound Functions
function playBeep(frequency, duration, delay, waveType) {
  if (isMuted) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const startTime = audioCtx.currentTime + (delay || 0);
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = waveType || "sine";
  osc.frequency.setValueAtTime(frequency, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.12, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

function playCorrectSound() {
  playBeep(523, 0.14, 0, "triangle");
  playBeep(659, 0.16, 0.1, "triangle");
  playBeep(784, 0.22, 0.2, "triangle");
}

function playWrongSound() {
  playBeep(240, 0.15, 0, "sawtooth");
  playBeep(185, 0.2, 0.12, "sawtooth");
}

function playSuccessSound() {
  playBeep(523, 0.14, 0, "triangle");
  playBeep(659, 0.14, 0.12, "triangle");
  playBeep(784, 0.16, 0.24, "triangle");
  playBeep(1046, 0.35, 0.36, "triangle");
}

// 5. Helper Functions
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
}

function showView(activeView) {
  cardView.classList.remove("active");
  splashView.classList.remove("active");
  gameView.classList.remove("active");
  level2View.classList.remove("active");
  activeView.classList.add("active");
}

function stopAllTimers() {
  clearInterval(timerId);
  clearTimeout(splashTimerId);
  clearTimeout(feedbackTimerId);
  timerId = null;
}

function hideModals() {
  timeoutModal.classList.add("hidden");
  successModal.classList.add("hidden");
  helpModal.classList.add("hidden");
  l2SuccessModal.classList.add("hidden");
  confettiLayer.innerHTML = "";
  l2ConfettiLayer.innerHTML = "";
}

function updateScoreAndTimer() {
  timerDisplay.textContent = formatTime(timeLeft);
  scoreDisplay.textContent = String(score);
}

function preloadImages() {
  const preloadPaths = [
    "assets/images/robot-wait.svg",
    "assets/images/robot-wrong.svg",
    "assets/images/robot-happy.svg",
    "assets/images/puzzle-robot.svg",
    "assets/images/badge-level2.svg"
  ];
  for (let i = 0; i < LEVELS.length; i++) {
    preloadPaths.push(LEVELS[i].conditionImg);
    preloadPaths.push(LEVELS[i].options[0].img);
    preloadPaths.push(LEVELS[i].options[1].img);
  }
  for (let j = 0; j < preloadPaths.length; j++) {
    const img = new Image();
    img.src = preloadPaths[j];
  }
}
preloadImages();

function setRobotImage(state) {
  if (state === "wrong") {
    robotImg.src = "assets/images/robot-wrong.svg";
  } else if (state === "happy") {
    robotImg.src = "assets/images/robot-happy.svg";
  } else {
    robotImg.src = "assets/images/robot-wait.svg";
  }
}

function clearDropSlot() {
  dropZone.classList.remove("filled", "drag-over");
  dropZone.innerHTML = '<span class="drop-question">?</span>';
}

// 6. Screen Flow & Game Logic
function openSplashScreen() {
  playBeep(520, 0.08, 0, "sine");
  showView(splashView);
  clearTimeout(splashTimerId);
  splashTimerId = setTimeout(startGame, 2000);
}

function startGame() {
  stopAllTimers();
  hideModals();
  showView(gameView);

  currentLevel = 0;
  score = 100;
  timeLeft = TOTAL_TIME_SECONDS;
  isLocked = false;
  isPaused = false;

  updateScoreAndTimer();
  loadLevel(currentLevel);

  timerId = setInterval(function () {
    if (isPaused) return;
    timeLeft = timeLeft - 1;
    if (timeLeft <= 0) {
      timeLeft = 0;
      updateScoreAndTimer();
      showTimeoutScreen();
    } else {
      updateScoreAndTimer();
    }
  }, 1000);
}

function loadLevel(index) {
  const level = LEVELS[index];
  if (!level) return;

  isLocked = false;
  conditionImg.src = level.conditionImg;
  conditionImg.alt = level.conditionText;
  conditionText.textContent = level.conditionText;
  miniConditionImg.src = level.conditionImg;

  clearDropSlot();
  setRobotImage("wait");
  optionsContainer.innerHTML = "";

  for (let i = 0; i < level.options.length; i++) {
    const option = level.options[i];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "choice-card";
    card.draggable = true;
    card.setAttribute("data-option-id", option.id);
    card.setAttribute("aria-label", option.label);

    card.innerHTML =
      '<span class="choice-port" aria-hidden="true"></span>' +
      '<img src="' + option.img + '" alt="' + option.label + '" class="choice-icon" draggable="false">';

    card.addEventListener("click", function () {
      checkAnswer(option, card);
    });

    card.addEventListener("dragstart", function (event) {
      if (isLocked) {
        event.preventDefault();
        return;
      }
      draggedOptionId = option.id;
      card.classList.add("dragging");
      if (event.dataTransfer) {
        event.dataTransfer.setData("text/plain", option.id);
      }
    });

    card.addEventListener("dragend", function () {
      card.classList.remove("dragging");
      draggedOptionId = null;
    });

    optionsContainer.appendChild(card);
  }
}

function checkAnswer(option, cardElement) {
  if (isLocked || isPaused) return;
  isLocked = true;

  const allCards = optionsContainer.querySelectorAll(".choice-card");
  for (let i = 0; i < allCards.length; i++) {
    allCards[i].classList.remove("selected");
  }
  cardElement.classList.add("selected");

  dropZone.classList.add("filled");
  dropZone.innerHTML = '<img src="' + option.img + '" alt="' + option.label + '" class="dropped-icon">';

  if (option.correct) {
    setRobotImage("happy");
    playCorrectSound();

    feedbackTimerId = setTimeout(function () {
      currentLevel = currentLevel + 1;
      if (currentLevel >= LEVELS.length) {
        showSuccessScreen();
      } else {
        loadLevel(currentLevel);
      }
    }, 850);
  } else {
    score = Math.max(0, score - 5);
    updateScoreAndTimer();
    setRobotImage("wrong");
    playWrongSound();

    feedbackTimerId = setTimeout(function () {
      cardElement.classList.remove("selected");
      clearDropSlot();
      setRobotImage("wait");
      isLocked = false;
    }, 900);
  }
}

function showTimeoutScreen() {
  stopAllTimers();
  hideModals();
  isLocked = true;
  playBeep(350, 0.25, 0, "square");
  playBeep(260, 0.35, 0.22, "square");
  timeoutModal.classList.remove("hidden");
}

function createConfetti(targetLayer) {
  const layer = targetLayer || confettiLayer;
  layer.innerHTML = "";
  const colors = ["#f472b6", "#38bdf8", "#f59e0b", "#4ade80", "#a78bfa", "#fb7185"];

  for (let i = 0; i < 36; i++) {
    const piece = document.createElement("span");
    const size = 6 + (i % 6);
    piece.className = "confetti-piece";
    piece.style.width = size + "px";
    piece.style.height = (i % 3 === 0 ? size : size * 1.4) + "px";
    piece.style.left = Math.floor(Math.random() * 100) + "%";
    piece.style.top = Math.floor(Math.random() * 42) + "%";
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.borderRadius = i % 4 === 0 ? "50%" : "2px";
    piece.style.animationDelay = (i % 5) * 0.25 + "s";
    layer.appendChild(piece);
  }
}

function showSuccessScreen() {
  stopAllTimers();
  hideModals();
  isLocked = true;
  level2Unlocked = true;
  level1FinalScore = score;

  const elapsed = TOTAL_TIME_SECONDS - timeLeft;
  finalScore.textContent = String(score);
  finalTiming.textContent = formatTime(elapsed);

  createConfetti();
  successModal.classList.remove("hidden");
  playSuccessSound();
}

// 7. Drag-and-Drop on THEN Box
dropZone.addEventListener("dragover", function (event) {
  if (isLocked) return;
  event.preventDefault();
  dropZone.classList.add("drag-over");
});

dropZone.addEventListener("dragleave", function () {
  dropZone.classList.remove("drag-over");
});

dropZone.addEventListener("drop", function (event) {
  event.preventDefault();
  dropZone.classList.remove("drag-over");
  if (isLocked) return;

  const optionId = (event.dataTransfer && event.dataTransfer.getData("text/plain")) || draggedOptionId;
  const level = LEVELS[currentLevel];
  if (!optionId || !level) return;

  for (let i = 0; i < level.options.length; i++) {
    if (level.options[i].id === optionId) {
      const card = optionsContainer.querySelector('[data-option-id="' + optionId + '"]');
      if (card) checkAnswer(level.options[i], card);
      break;
    }
  }
});

// 8. Navigation and Button Events
launchCard.addEventListener("click", openSplashScreen);
launchCard.addEventListener("keydown", function (event) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openSplashScreen();
  }
});

splashView.addEventListener("click", startGame);
splashView.addEventListener("keydown", function (event) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    startGame();
  }
});

btnHome.addEventListener("click", function () {
  stopAllTimers();
  hideModals();
  showView(cardView);
});

function syncSoundIcons() {
  iconSoundOn.classList.toggle("hidden", isMuted);
  iconSoundOff.classList.toggle("hidden", !isMuted);
  l2IconSoundOn.classList.toggle("hidden", isMuted);
  l2IconSoundOff.classList.toggle("hidden", !isMuted);
}

btnSound.addEventListener("click", function () {
  isMuted = !isMuted;
  syncSoundIcons();
  if (!isMuted) playBeep(520, 0.08, 0, "sine");
});

btnReset.addEventListener("click", function () {
  playBeep(520, 0.08, 0, "sine");
  startGame();
});

btnTimeoutRetry.addEventListener("click", function () {
  playBeep(520, 0.08, 0, "sine");
  startGame();
});

btnSuccessReplay.addEventListener("click", function () {
  playBeep(520, 0.08, 0, "sine");
  startGame();
});

btnSuccessSpeak.addEventListener("click", function (event) {
  event.stopPropagation();
  playSuccessSound();
  if (!isMuted && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance("Success! You completed this lab.");
    window.speechSynthesis.speak(msg);
  }
});

btnFullscreen.addEventListener("click", function () {
  playBeep(520, 0.08, 0, "sine");
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(function () {});
  } else {
    document.exitFullscreen().catch(function () {});
  }
});

btnHelp.addEventListener("click", function () {
  playBeep(520, 0.08, 0, "sine");
  isPaused = true;
  helpModal.classList.remove("hidden");
});

btnCloseHelp.addEventListener("click", function () {
  playBeep(520, 0.08, 0, "sine");
  helpModal.classList.add("hidden");
  isPaused = false;
});

helpModal.addEventListener("click", function (event) {
  if (event.target === helpModal) {
    helpModal.classList.add("hidden");
    isPaused = false;
  }
});

// =======================================================
// 9. LEVEL 2 - ROBOT PICTURE PUZZLE (10 PIECES)
// =======================================================
function shuffleArray(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

function updateLevel2Hud() {
  const percent = l2PlacedCount * 10;
  l2ScoreDisplay.textContent = String(level1FinalScore + l2Score);
  l2ProgressText.textContent = l2PlacedCount + " / 10 Pieces";
  l2ProgressBar.style.width = percent + "%";
  l2ProgressBar.parentElement.setAttribute("aria-valuenow", String(percent));
}

function setPieceBackgroundPosition(pieceElement, pieceIndex) {
  const col = pieceIndex % 5;
  const row = Math.floor(pieceIndex / 5);
  pieceElement.style.backgroundPosition = (col * 25) + "% " + (row * 100) + "%";
}

function openLevel2() {
  if (!level2Unlocked) return;
  hideModals();
  showView(level2View);
  initLevel2Puzzle();
}

function initLevel2Puzzle() {
  l2PlacedCount = 0;
  l2Score = 0;
  draggedPieceIndex = null;
  selectedPieceIndex = null;

  puzzleBoard.classList.remove("hidden");
  completedRobotImg.classList.add("hidden");
  l2SuccessModal.classList.add("hidden");

  puzzleBoard.innerHTML = "";
  puzzleTray.innerHTML = "";
  updateLevel2Hud();

  // Create 10 target slots (5 columns x 2 rows)
  for (let i = 0; i < 10; i++) {
    const slot = document.createElement("div");
    slot.className = "puzzle-slot";
    slot.setAttribute("data-slot-index", String(i));
    slot.innerHTML = '<span class="slot-number">' + (i + 1) + "</span>";

    slot.addEventListener("dragover", function (event) {
      if (slot.classList.contains("filled")) return;
      event.preventDefault();
      slot.classList.add("drag-over");
    });

    slot.addEventListener("dragleave", function () {
      slot.classList.remove("drag-over");
    });

    slot.addEventListener("drop", function (event) {
      event.preventDefault();
      slot.classList.remove("drag-over");
      const rawIndex = event.dataTransfer ? event.dataTransfer.getData("text/plain") : "";
      const pieceIndex = rawIndex !== "" ? Number(rawIndex) : draggedPieceIndex;
      tryPlacePuzzlePiece(pieceIndex, i, slot);
    });

    slot.addEventListener("click", function () {
      if (selectedPieceIndex !== null) {
        tryPlacePuzzlePiece(selectedPieceIndex, i, slot);
      }
    });

    puzzleBoard.appendChild(slot);
  }

  // Create 10 shuffled puzzle pieces
  const order = shuffleArray([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (let k = 0; k < order.length; k++) {
    const idx = order[k];
    const piece = document.createElement("div");
    piece.className = "puzzle-piece";
    piece.draggable = true;
    piece.setAttribute("data-piece-index", String(idx));
    piece.setAttribute("role", "button");
    piece.setAttribute("tabindex", "0");
    piece.setAttribute("aria-label", "Robot puzzle piece " + (idx + 1));
    setPieceBackgroundPosition(piece, idx);

    piece.addEventListener("dragstart", function (event) {
      draggedPieceIndex = idx;
      selectedPieceIndex = null;
      if (event.dataTransfer) {
        event.dataTransfer.setData("text/plain", String(idx));
      }
    });

    piece.addEventListener("dragend", function () {
      draggedPieceIndex = null;
    });

    piece.addEventListener("click", function () {
      const allTrayPieces = puzzleTray.querySelectorAll(".puzzle-piece");
      for (let p = 0; p < allTrayPieces.length; p++) {
        allTrayPieces[p].classList.remove("selected");
      }
      if (selectedPieceIndex === idx) {
        selectedPieceIndex = null;
      } else {
        selectedPieceIndex = idx;
        piece.classList.add("selected");
      }
    });

    puzzleTray.appendChild(piece);
  }
}

function tryPlacePuzzlePiece(pieceIndex, slotIndex, slotElement) {
  if (pieceIndex === null || isNaN(pieceIndex)) return;
  if (slotElement.classList.contains("filled")) return;

  if (pieceIndex === slotIndex) {
    const pieceElement = puzzleTray.querySelector('[data-piece-index="' + pieceIndex + '"]');
    if (!pieceElement) return;

    pieceElement.draggable = false;
    pieceElement.classList.remove("selected");
    pieceElement.classList.add("in-slot");
    slotElement.innerHTML = "";
    slotElement.classList.add("filled");
    slotElement.appendChild(pieceElement);

    selectedPieceIndex = null;
    draggedPieceIndex = null;
    l2PlacedCount = l2PlacedCount + 1;
    l2Score = l2Score + 10;
    updateLevel2Hud();
    playCorrectSound();

    if (l2PlacedCount === 10) {
      completeLevel2Puzzle();
    }
  } else {
    playWrongSound();
    slotElement.classList.add("wrong-drop");
    setTimeout(function () {
      slotElement.classList.remove("wrong-drop");
    }, 450);
  }
}

function completeLevel2Puzzle() {
  puzzleBoard.classList.add("hidden");
  completedRobotImg.classList.remove("hidden");
  playSuccessSound();

  setTimeout(function () {
    l2FinalScore.textContent = String(level1FinalScore + l2Score);
    createConfetti(l2ConfettiLayer);
    l2SuccessModal.classList.remove("hidden");
  }, 850);
}

btnGoLevel2.addEventListener("click", function () {
  playBeep(520, 0.08, 0, "sine");
  openLevel2();
});

btnL2Home.addEventListener("click", function () {
  hideModals();
  showView(cardView);
});

btnL2Sound.addEventListener("click", function () {
  isMuted = !isMuted;
  syncSoundIcons();
  if (!isMuted) playBeep(520, 0.08, 0, "sine");
});

btnL2Reset.addEventListener("click", function () {
  playBeep(520, 0.08, 0, "sine");
  initLevel2Puzzle();
});

btnPlayAgain.addEventListener("click", function () {
  playBeep(520, 0.08, 0, "sine");
  level2Unlocked = false;
  level1FinalScore = 0;
  startGame();
});

