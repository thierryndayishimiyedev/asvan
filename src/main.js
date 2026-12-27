const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function addAmbientEffects() {
  const ambient = document.querySelector("#ambient");
  const heartCount = prefersReducedMotion ? 8 : 18;
  for (let i = 0; i < heartCount; i += 1) {
    const heart = document.createElement("span");
    heart.className = i % 3 === 0 ? "petal" : "floating-heart";
    heart.textContent = i % 3 === 0 ? "" : "♥";
    heart.style.left = `${(i * 37 + 6) % 100}%`;
    heart.style.setProperty("--duration", `${10 + (i % 7)}s`);
    heart.style.setProperty("--delay", `${-(i * 1.7)}s`);
    heart.style.setProperty("--drift", `${-55 + (i % 9) * 18}px`);
    heart.style.setProperty("--size", `${12 + (i % 4) * 5}px`);
    ambient.appendChild(heart);
  }
  if (!prefersReducedMotion) {
    for (let i = 0; i < 12; i += 1) {
      const spark = document.createElement("span");
      spark.className = "spark";
      spark.style.left = `${(i * 43 + 11) % 100}%`;
      spark.style.setProperty("--duration", `${8 + (i % 5)}s`);
      spark.style.setProperty("--delay", `${-(i * 1.1)}s`);
      ambient.appendChild(spark);
    }
  }
}

function releaseHearts(amount = 28, originX = window.innerWidth / 2) {
  if (prefersReducedMotion) return;
  for (let i = 0; i < amount; i += 1) {
    const heart = document.createElement("span");
    heart.textContent = i % 4 === 0 ? "♡" : "♥";
    Object.assign(heart.style, {
      position: "fixed",
      zIndex: "120",
      left: `${originX + (Math.random() - 0.5) * 180}px`,
      bottom: "-30px",
      color: i % 3 === 0 ? "#c2185b" : "#ec407a",
      fontSize: `${14 + Math.random() * 22}px`,
      pointerEvents: "none",
      textShadow: "0 4px 12px rgba(136,14,79,.18)",
      transition: `transform ${2.5 + Math.random() * 2}s cubic-bezier(.2,.7,.2,1), opacity ${2.5 + Math.random() * 2}s ease`
    });
    document.body.appendChild(heart);
    requestAnimationFrame(() => {
      heart.style.transform = `translate(${(Math.random() - 0.5) * 380}px, ${-(window.innerHeight * (.55 + Math.random() * .5))}px) rotate(${Math.random() * 360}deg)`;
      heart.style.opacity = "0";
    });
    setTimeout(() => heart.remove(), 5000);
  }
}

addAmbientEffects();

const reveals = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
reveals.forEach((element) => observer.observe(element));

document.querySelectorAll("[data-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.scroll);
    target?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    document.querySelector(".nav-links")?.classList.remove("open");
    document.querySelector(".nav-toggle")?.setAttribute("aria-expanded", "false");
  });
});

const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});

const sections = [...document.querySelectorAll("main section[id]")];
const navButtons = [...document.querySelectorAll(".nav-links button")];
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navButtons.forEach((button) => button.classList.toggle("active", button.dataset.scroll === entry.target.id));
    }
  });
}, { rootMargin: "-40% 0px -55%" });
sections.forEach((section) => navObserver.observe(section));

document.querySelector("#openGift").addEventListener("click", (event) => {
  releaseHearts(40, event.clientX);
  switchToSecondSong();
  setTimeout(() => document.querySelector("#queen").scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" }), 350);
});

const envelope = document.querySelector("#envelope");
const closeLetterButton = document.querySelector("#closeLetter");
envelope.addEventListener("click", () => {
  const open = envelope.classList.toggle("open");
  envelope.setAttribute("aria-expanded", String(open));
  envelope.closest(".letter-stage").classList.toggle("opened", open);
  closeLetterButton.setAttribute("aria-hidden", String(!open));
  if (open) {
    tryPlayFirstSong();
    releaseHearts(16, envelope.getBoundingClientRect().left + envelope.offsetWidth / 2);
  }
});
closeLetterButton.addEventListener("click", (event) => {
  event.stopPropagation();
  envelope.classList.remove("open");
  envelope.setAttribute("aria-expanded", "false");
  envelope.closest(".letter-stage").classList.remove("opened");
  closeLetterButton.setAttribute("aria-hidden", "true");
  envelope.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
});

const galleryItems = [...document.querySelectorAll(".gallery-item")];
const lightbox = document.querySelector("#lightbox");
const lightboxImage = lightbox.querySelector("img");
const lightboxCaption = lightbox.querySelector("figcaption");
let lightboxIndex = 0;
let touchStartX = 0;

function showLightbox(index) {
  lightboxIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[lightboxIndex];
  const image = item.querySelector("img");
  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt;
  lightboxCaption.textContent = item.querySelector("span")?.innerText.replace(/\n/g, " ") || image.alt;
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

galleryItems.forEach((item, index) => item.addEventListener("click", () => showLightbox(index)));
lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showLightbox(lightboxIndex - 1));
lightbox.querySelector(".lightbox-next").addEventListener("click", () => showLightbox(lightboxIndex + 1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
lightbox.addEventListener("touchstart", (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
lightbox.addEventListener("touchend", (event) => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) > 50) showLightbox(lightboxIndex + (distance < 0 ? 1 : -1));
}, { passive: true });
document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showLightbox(lightboxIndex - 1);
  if (event.key === "ArrowRight") showLightbox(lightboxIndex + 1);
});

const giftBox = document.querySelector("#giftBox");
const celebration = document.querySelector("#celebration");

function launchConfetti() {
  if (prefersReducedMotion) return;
  const colors = ["#ec407a", "#f8bbd0", "#fff", "#c2185b", "#ffd54f"];
  for (let i = 0; i < 180; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty("--x", `${-180 + Math.random() * 360}px`);
    piece.style.setProperty("--fall", `${2.5 + Math.random() * 3}s`);
    piece.style.animationDelay = `${Math.random() * .8}s`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 6500);
  }
}

giftBox.addEventListener("click", () => {
  switchToSecondSong();
  giftBox.classList.add("open");
  launchConfetti();
  releaseHearts(120, window.innerWidth / 2);
  setTimeout(() => {
    celebration.classList.add("open");
    celebration.setAttribute("aria-hidden", "false");
  }, 800);
});
document.querySelector(".celebration-close").addEventListener("click", () => {
  celebration.classList.remove("open");
  celebration.setAttribute("aria-hidden", "true");
});

const music = document.querySelector("#music");
const musicControl = document.querySelector("#musicControl");
const musicVolume = document.querySelector("#musicVolume");
const songName = document.querySelector("#songName");
const songStatus = document.querySelector("#songStatus");
let targetVolume = 0.35;
let currentSong = "first";
let secondSongStarted = false;
let fadeTimer = null;

function setMusicVisual(playing) {
  musicControl.classList.toggle("playing", playing);
  musicControl.setAttribute("aria-pressed", String(playing));
  musicControl.setAttribute("aria-label", playing ? "Hagarika umuziki" : "Shiraho umuziki");
}

async function tryPlayFirstSong() {
  if (currentSong !== "first") return;
  music.volume = targetVolume;
  try {
    await music.play();
    setMusicVisual(true);
  } catch {
    setMusicVisual(false);
  }
}

function fadeAudio(fromVolume, toVolume, duration, callback) {
  clearInterval(fadeTimer);
  const start = performance.now();
  fadeTimer = setInterval(() => {
    const progress = Math.min((performance.now() - start) / duration, 1);
    music.volume = Math.max(0, Math.min(1, fromVolume + (toVolume - fromVolume) * progress));
    if (progress >= 1) {
      clearInterval(fadeTimer);
      fadeTimer = null;
      if (callback) callback();
    }
  }, 40);
}

async function switchToSecondSong() {
  if (secondSongStarted) return;
  secondSongStarted = true;
  currentSong = "second";
  songStatus.textContent = "SECOND SONG";
  songName.textContent = "Our Romantic Song";

  fadeAudio(music.volume, 0, 900, () => {
    music.pause();
    music.removeAttribute("src");
    music.load();
    music.src = "/music/second-song.mp3";
    music.loop = true;

    const seekAndPlay = async () => {
      try {
        if (Number.isFinite(music.duration) && music.duration > 0) {
          music.currentTime = music.duration / 2;
        }
      } catch {
        music.currentTime = 0;
      }
      music.volume = 0;
      try {
        await music.play();
        setMusicVisual(true);
        fadeAudio(0, targetVolume, 1200);
      } catch {
        setMusicVisual(false);
      }
    };

    if (music.readyState >= 1) {
      seekAndPlay();
    } else {
      music.addEventListener("loadedmetadata", seekAndPlay, { once: true });
      music.load();
    }
  });
}

musicControl.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      setMusicVisual(true);
    } catch {
      setMusicVisual(false);
    }
  } else {
    music.pause();
    setMusicVisual(false);
  }
});

musicVolume.addEventListener("input", () => {
  targetVolume = Number(musicVolume.value) / 100;
  music.volume = targetVolume;
});

music.addEventListener("play", () => setMusicVisual(true));
music.addEventListener("pause", () => setMusicVisual(false));
music.addEventListener("error", () => {
  musicControl.title = "Umuziki ntiwabonetse — urupapuro rukomeza gukora neza";
  songStatus.textContent = "SONG NOT ADDED";
});

music.volume = targetVolume;
tryPlayFirstSong();
music.addEventListener("canplay", () => {
  if (currentSong === "first") {
    songStatus.textContent = "AVANT TOI";
  }
  if (currentSong === "second") {
    songStatus.textContent = "SECOND SONG";
  }
}, { once: true });

const firstInteraction = () => {
  if (currentSong === "first" && music.paused) tryPlayFirstSong();
  document.removeEventListener("pointerdown", firstInteraction);
  document.removeEventListener("keydown", firstInteraction);
};
document.addEventListener("pointerdown", firstInteraction, { once: true });
document.addEventListener("touchstart", firstInteraction, { once: true, passive: true });
document.addEventListener("keydown", firstInteraction, { once: true });
