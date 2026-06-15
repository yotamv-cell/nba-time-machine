const story = window.NBA_STORY;
const quiz = window.NBA_QUIZ;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const storageKey = "nba-time-machine-progress";
const scoreKey = "nba-time-machine-best-score";

let currentStory = 0;
let explored = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]"));
let soundOn = false;
let quizIndex = 0;
let quizScore = 0;
let quizLocked = false;

const elements = {
  image: $("#storyImage"),
  number: $("#storyNumber"),
  year: $("#storyYear"),
  era: $("#storyEra"),
  title: $("#storyTitle"),
  caption: $("#storyCaption"),
  why: $("#storyWhy"),
  fact: $("#storyFact"),
  mark: $("#markExplored"),
  markText: $("#markExplored .mark-text"),
  timeline: $("#timelineGrid"),
  progressCount: $("#heroProgressCount"),
  progressBar: $("#heroProgressBar")
};

function playTone(frequency = 440, duration = 0.08) {
  if (!soundOn) return;
  const context = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = frequency;
  oscillator.type = "sine";
  gain.gain.setValueAtTime(0.06, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + duration);
}

function updateProgress() {
  const count = explored.size;
  elements.progressCount.textContent = count;
  elements.progressBar.style.width = `${(count / story.length) * 100}%`;
  localStorage.setItem(storageKey, JSON.stringify([...explored]));
}

function updateMarkButton() {
  const done = explored.has(story[currentStory].number);
  elements.mark.classList.toggle("is-marked", done);
  elements.markText.textContent = done ? "Explored!" : "Mark as explored";
  elements.mark.setAttribute("aria-pressed", String(done));
}

function renderStory(index, options = {}) {
  currentStory = (index + story.length) % story.length;
  const item = story[currentStory];
  elements.image.classList.add("is-changing");
  window.setTimeout(() => {
    elements.image.src = `assets/images/${item.image}`;
    elements.image.alt = `${item.title}, an AI-generated historical reenactment`;
    elements.number.textContent = String(item.number).padStart(2, "0");
    elements.year.textContent = item.year;
    elements.era.textContent = `${item.era} era`;
    elements.title.textContent = item.title;
    elements.caption.textContent = item.caption;
    elements.why.textContent = item.why;
    elements.fact.textContent = item.fact;
    elements.image.classList.remove("is-changing");
    updateMarkButton();
    $$(".timeline-card").forEach((card) => {
      card.classList.toggle("is-current", Number(card.dataset.index) === currentStory);
    });
  }, 110);
  if (options.scroll) {
    $("#story").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  playTone(330 + currentStory * 8);
}

function markCurrent() {
  const number = story[currentStory].number;
  if (explored.has(number)) {
    explored.delete(number);
  } else {
    explored.add(number);
    playTone(660, 0.14);
  }
  updateMarkButton();
  updateProgress();
  renderTimeline($(".era-filter.active")?.dataset.era || "all");
}

function renderTimeline(filter = "all") {
  const filtered = filter === "all" ? story : story.filter((item) => item.era === filter);
  elements.timeline.innerHTML = filtered.map((item) => {
    const index = story.findIndex((entry) => entry.number === item.number);
    const done = explored.has(item.number);
    return `
      <button class="timeline-card ${done ? "is-explored" : ""} ${index === currentStory ? "is-current" : ""}" type="button" data-index="${index}">
        <span class="timeline-thumb">
          <img src="assets/images/${item.image}" alt="" loading="lazy">
          <span class="timeline-status" aria-label="${done ? "Explored" : "Not explored"}">${done ? "✓" : item.number}</span>
        </span>
        <span class="timeline-card-copy">
          <span class="timeline-year">${item.year}</span>
          <strong>${item.title}</strong>
          <span>${item.era}</span>
        </span>
      </button>
    `;
  }).join("");

  $$(".timeline-card").forEach((card) => {
    card.addEventListener("click", () => renderStory(Number(card.dataset.index), { scroll: true }));
  });
}

function setupSwipe() {
  const visual = $("#storyVisual");
  let startX = 0;
  visual.addEventListener("touchstart", (event) => {
    startX = event.changedTouches[0].screenX;
  }, { passive: true });
  visual.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].screenX - startX;
    if (Math.abs(distance) > 55) renderStory(currentStory + (distance < 0 ? 1 : -1));
  }, { passive: true });
}

function renderQuiz() {
  const question = quiz[quizIndex];
  quizLocked = false;
  $("#quizProgress").textContent = `Question ${quizIndex + 1} of ${quiz.length}`;
  $("#quizLiveScore").textContent = `Score: ${quizScore}`;
  $("#quizProgressBar").style.width = `${((quizIndex + 1) / quiz.length) * 100}%`;
  $("#quizKicker").textContent = `${question.era} era`;
  $("#quizQuestion").textContent = question.question;
  $("#quizFeedback").hidden = true;
  $("#nextQuestion").hidden = true;
  $("#answerGrid").innerHTML = question.answers.map((answer, index) =>
    `<button class="answer-button" type="button" data-answer="${index}"><span>${String.fromCharCode(65 + index)}</span>${answer}</button>`
  ).join("");
  $$(".answer-button").forEach((button) => {
    button.addEventListener("click", () => answerQuestion(Number(button.dataset.answer)));
  });
}

function answerQuestion(answerIndex) {
  if (quizLocked) return;
  quizLocked = true;
  const question = quiz[quizIndex];
  const correct = answerIndex === question.correct;
  if (correct) {
    quizScore += 1;
    playTone(720, 0.16);
  } else {
    playTone(190, 0.2);
  }
  $$(".answer-button").forEach((button, index) => {
    button.disabled = true;
    if (index === question.correct) button.classList.add("is-correct");
    if (index === answerIndex && !correct) button.classList.add("is-wrong");
  });
  $("#quizLiveScore").textContent = `Score: ${quizScore}`;
  $("#feedbackTitle").textContent = correct ? "Swish! Correct." : "Good try!";
  $("#feedbackText").textContent = question.explanation;
  $("#quizFeedback").className = `quiz-feedback ${correct ? "correct" : "wrong"}`;
  $("#quizFeedback").hidden = false;
  $("#nextQuestion").textContent = quizIndex === quiz.length - 1 ? "See my score →" : "Next question →";
  $("#nextQuestion").hidden = false;
}

function nextQuizQuestion() {
  quizIndex += 1;
  if (quizIndex >= quiz.length) {
    finishQuiz();
  } else {
    renderQuiz();
  }
}

function finishQuiz() {
  $("#quizCard").hidden = true;
  $("#quizResult").hidden = false;
  $("#finalScore").textContent = quizScore;
  const messages = [
    "A fresh rookie! Explore the timeline and try again.",
    "Nice hustle. Your history game is growing.",
    "Strong performance. You know your eras.",
    "All-Star level! You really know NBA history.",
    "Perfect score. History MVP!"
  ];
  const messageIndex = quizScore === 10 ? 4 : Math.min(3, Math.floor(quizScore / 3));
  $("#resultMessage").textContent = messages[messageIndex];
  const best = Math.max(Number(localStorage.getItem(scoreKey) || 0), quizScore);
  localStorage.setItem(scoreKey, String(best));
  $("#bestScore").textContent = best;
}

function restartQuiz() {
  quizIndex = 0;
  quizScore = 0;
  $("#quizResult").hidden = true;
  $("#quizCard").hidden = false;
  renderQuiz();
}

$("#prevStory").addEventListener("click", () => renderStory(currentStory - 1));
$("#nextStory").addEventListener("click", () => renderStory(currentStory + 1));
elements.mark.addEventListener("click", markCurrent);
$("#nextQuestion").addEventListener("click", nextQuizQuestion);
$("#restartQuiz").addEventListener("click", restartQuiz);

$("#soundToggle").addEventListener("click", () => {
  soundOn = !soundOn;
  $("#soundToggle").setAttribute("aria-pressed", String(soundOn));
  $(".sound-label").textContent = soundOn ? "Sounds on" : "Sounds off";
  if (soundOn) playTone(520, 0.12);
});

$$(".era-filter").forEach((button) => {
  button.addEventListener("click", () => {
    $$(".era-filter").forEach((filter) => filter.classList.remove("active"));
    button.classList.add("active");
    renderTimeline(button.dataset.era);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.target.matches("button, a")) return;
  if (event.key === "ArrowLeft") renderStory(currentStory - 1);
  if (event.key === "ArrowRight") renderStory(currentStory + 1);
});

$("#bestScore").textContent = localStorage.getItem(scoreKey) || "0";
renderStory(0);
renderTimeline();
renderQuiz();
updateProgress();
setupSwipe();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("service-worker.js"));
}
