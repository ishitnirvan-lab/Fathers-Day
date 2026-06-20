const loader = document.getElementById("loader");
const cursorGlow = document.getElementById("cursorGlow");
const typingLine = document.getElementById("typingLine");
const musicToggle = document.getElementById("musicToggle");
const musicIcon = document.getElementById("musicIcon");
const musicPanel = document.querySelector(".music-panel");
const volumeSlider = document.getElementById("volumeSlider");
const bgMusic = document.getElementById("bgMusic");
const surpriseButton = document.getElementById("surpriseButton");
const surpriseMessage = document.getElementById("surpriseMessage");
const voiceInput = document.getElementById("voiceInput");
const voicePlayer = document.getElementById("voicePlayer");
const canvas = document.getElementById("celebrationCanvas");
const ctx = canvas.getContext("2d");

const typedMessages = [
  "Thank you for every sacrifice.",
  "Thank you for every lesson.",
  "Thank you for every hug.",
  "Thank you for being my hero."
];

const quotes = [
  "A father is someone you look up to no matter how tall you grow.",
  "My first hero, my forever role model.",
  "Behind every great child is an amazing father."
];

let audioCtx;
let masterGain;
let musicTimer;
let isPlaying = false;
let quoteIndex = 0;
let particles = [];

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("is-hidden"), 1800);
});

document.addEventListener("pointermove", (event) => {
  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;
});

document.addEventListener("pointermove", (event) => {
  const parallax = document.querySelector("[data-parallax]");
  const x = (event.clientX / window.innerWidth - 0.5) * 14;
  const y = (event.clientY / window.innerHeight - 0.5) * 14;
  parallax.style.backgroundPosition = `calc(50% + ${x}px) calc(50% + ${y}px)`;
});

async function typeLoop() {
  let messageIndex = 0;
  while (typingLine) {
    const message = typedMessages[messageIndex % typedMessages.length];
    for (let i = 0; i <= message.length; i += 1) {
      typingLine.textContent = message.slice(0, i);
      await wait(44);
    }
    await wait(1200);
    for (let i = message.length; i >= 0; i -= 1) {
      typingLine.textContent = message.slice(0, i);
      await wait(22);
    }
    messageIndex += 1;
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function setupReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        if (entry.target.classList.contains("stat-card")) animateCount(entry.target);
      }
    });
  }, { threshold: 0.18 });

  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

function animateCount(card) {
  const target = card.querySelector("[data-count]");
  if (!target || target.dataset.done) return;
  target.dataset.done = "true";
  const max = Number(target.dataset.count);
  const start = performance.now();
  const duration = 1400;

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    target.textContent = Math.round(max * eased).toLocaleString();
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

function cycleQuotes() {
  const quoteCloud = document.getElementById("quoteCloud");
  setInterval(() => {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    quoteCloud.animate(
      [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(12px)" }],
      { duration: 300, easing: "ease" }
    ).onfinish = () => {
      quoteCloud.textContent = quotes[quoteIndex];
      quoteCloud.animate(
        [{ opacity: 0, transform: "translateY(-12px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 450, easing: "ease" }
      );
    };
  }, 4300);
}

function ensureAudio() {
  if (audioCtx) return;
  audioCtx = new AudioContext();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = Number(volumeSlider.value);
  masterGain.connect(audioCtx.destination);
}

function playNote(frequency, start, duration, gain = 0.12) {
  const osc = audioCtx.createOscillator();
  const toneGain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.value = frequency;
  toneGain.gain.setValueAtTime(0, start);
  toneGain.gain.linearRampToValueAtTime(gain, start + 0.03);
  toneGain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(toneGain);
  toneGain.connect(masterGain);
  osc.start(start);
  osc.stop(start + duration + 0.08);
}

function schedulePianoPhrase() {
  const now = audioCtx.currentTime;
  const notes = [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66];
  notes.forEach((note, index) => {
    playNote(note, now + index * 0.42, 1.2, index % 3 === 0 ? 0.11 : 0.075);
    if (index % 2 === 0) playNote(note / 2, now + index * 0.42, 1.6, 0.06);
  });
}

function toggleMusic() {
  isPlaying = !isPlaying;

  musicPanel.classList.toggle("is-playing", isPlaying);
  musicIcon.textContent = isPlaying ? "Pause" : "Play";
  musicToggle.setAttribute(
    "aria-label",
    isPlaying ? "Pause music" : "Play music"
  );

  if (isPlaying) {
    bgMusic.play();
  } else {
    bgMusic.pause();
  }
}

volumeSlider.addEventListener("input", () => {
  bgMusic.volume = Number(volumeSlider.value);
});

musicToggle.addEventListener("click", toggleMusic);

document.addEventListener("click", () => {
  if (!isPlaying) {
    toggleMusic();
  }
}, { once: true });

voiceInput.addEventListener("change", () => {
  const [file] = voiceInput.files;
  if (!file) return;
  voicePlayer.src = URL.createObjectURL(file);
  voicePlayer.play();
});

function resizeCanvas() {
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

function launchCelebration() {
  const colors = ["#fbbf24", "#fb923c", "#f8fafc", "#f3a8a6", "#60a5fa"];
  for (let i = 0; i < 160; i += 1) {
    particles.push({
      x: window.innerWidth / 2,
      y: window.innerHeight * 0.58,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.9) * 12,
      size: Math.random() * 6 + 2,
      life: 120,
      color: colors[Math.floor(Math.random() * colors.length)],
      spin: Math.random() * 8
    });
  }
}

function animateCelebration() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles = particles.filter((particle) => particle.life > 0);
  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.08;
    particle.life -= 1;
    ctx.save();
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.life * particle.spin * 0.01);
    ctx.globalAlpha = Math.max(particle.life / 120, 0);
    ctx.fillStyle = particle.color;
    ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 1.7);
    ctx.restore();
  });
  requestAnimationFrame(animateCelebration);
}

surpriseButton.addEventListener("click", () => {
  surpriseMessage.classList.add("is-visible");
  surpriseButton.textContent = "Surprise Opened";
  launchCelebration();
  document.body.animate(
    [{ filter: "brightness(1)" }, { filter: "brightness(1.45)" }, { filter: "brightness(1)" }],
    { duration: 520, easing: "ease-out" }
  );
});

resizeCanvas();
window.addEventListener("resize", resizeCanvas);
setupReveal();
cycleQuotes();
typeLoop();
animateCelebration();
bgMusic.volume = 0.38;