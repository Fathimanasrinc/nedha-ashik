class ConfettiCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");
    this.particles = [];
    this.animationId = null;
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  fire(options = {}) {
    if (!this.canvas) return;
    const {
      count = 120,
      colors = ["#2E8B7F", "#ffffff", "#D4AF37", "#3AA899", "#E6F2EF", "#DCD6C8"],
      spread = 80,
      startX = 0.5,
      startY = 0.5,
      gravity = 0.5,
      drift = 0,
      decay = 0.94,
    } = options;

    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * spread * 2 - spread) * (Math.PI / 180) - Math.PI / 2;
      const velocity = 8 + Math.random() * 8;
      this.particles.push({
        x: this.canvas.width * startX,
        y: this.canvas.height * startY,
        vx: Math.cos(angle) * velocity + (Math.random() - 0.5) * drift,
        vy: Math.sin(angle) * velocity,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 3 + Math.random() * 5,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        gravity,
        decay,
        alpha: 1,
        shape: Math.random() > 0.5 ? "rect" : "circle",
      });
    }

    if (!this.animationId) {
      this.animate();
    }
  }

  animate() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles = this.particles.filter((p) => {
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= p.decay;
      p.vy *= p.decay;
      p.rotation += p.rotationSpeed;
      p.alpha -= 0.008;

      if (p.alpha <= 0) return false;

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rotation * Math.PI) / 180);
      this.ctx.globalAlpha = p.alpha;
      this.ctx.fillStyle = p.color;

      if (p.shape === "rect") {
        this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      } else {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.restore();
      return true;
    });

    if (this.particles.length > 0) {
      this.animationId = requestAnimationFrame(() => this.animate());
    } else {
      this.animationId = null;
    }
  }
}

function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = parseInt(el.dataset.delay || "0", 10);
          setTimeout(() => {
            el.classList.add("visible");
          }, delay);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  document.querySelectorAll(".animate-on-scroll").forEach((el) => {
    observer.observe(el);
  });
}

function initEnvelope() {
  const envelopeInteractive = document.getElementById("envelope-interactive");
  const envelopeSection = document.getElementById("envelope-section");
  const mainContent = document.getElementById("main-content");
  const musicBtn = document.getElementById("music-btn");

  if (!envelopeInteractive || !envelopeSection) return;

  const confetti = new ConfettiCanvas("confetti-canvas-envelope");
  let opened = false;

  envelopeInteractive.addEventListener("click", () => {
    if (opened) return;
    opened = true;

    envelopeInteractive.style.transition =
      "transform 0.8s var(--transition-smooth), opacity 0.8s ease";
    envelopeInteractive.style.transform = "scale(0.8) rotate(-2deg)";
    envelopeInteractive.style.opacity = "0";

    setTimeout(() => {
      for (let burst = 0; burst < 3; burst++) {
        setTimeout(() => {
          confetti.fire({
            startX: 0.5,
            startY: 0.5,
            spread: 180,
            count: 70,
            gravity: 0.25,
            colors: ["#466b53", "#6a9c7d", "#f3f0e1", "#ffffff"],
          });
        }, burst * 150);
      }

      setTimeout(() => {
        envelopeSection.classList.add("hidden");
        mainContent.style.display = "block";
        if (musicBtn) musicBtn.style.display = "flex";
        initScrollAnimations();
      }, 1000);
    }, 600);
  });
}

function initDateCard() {
  const openDateBtn = document.getElementById("open-date-btn");
  const dateCardFront = document.getElementById("date-card-front");
  const dateCardBack = document.getElementById("date-card-back");
  const dateCard = document.getElementById("date-card");

  if (!openDateBtn || !dateCard) return;

  const confetti = new ConfettiCanvas("confetti-canvas-date");
  let revealed = false;

  const reveal = () => {
    if (revealed) return;
    revealed = true;

    dateCard.style.transition = "transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)";
    dateCard.style.transform = "scale(0.95)";

    setTimeout(() => {
      dateCardFront.style.display = "none";
      dateCardBack.style.display = "flex";
      dateCard.style.transform = "scale(1)";

      const rect = dateCard.getBoundingClientRect();
      const startX = (rect.left + rect.width / 2) / window.innerWidth;
      const startY = (rect.top + rect.height / 2) / window.innerHeight;
      confetti.fire({ startX, startY, spread: 120, count: 100, gravity: 0.5 });
    }, 300);
  };

  dateCard.addEventListener("click", reveal);
}

function initCountdown() {
  // Nikkah Date: Wednesday, December 23, 2026 at 10:30 AM IST (+05:30)
  const targetTime = new Date("2026-12-23T10:30:00+05:30").getTime();

  const daysEl = document.getElementById("countdown-days");
  const hoursEl = document.getElementById("countdown-hours");
  const minutesEl = document.getElementById("countdown-minutes");
  const secondsEl = document.getElementById("countdown-seconds");

  function updateDigit(el, value) {
    if (!el || el.textContent === value) return;
    el.style.transform = "translateY(-4px)";
    el.style.opacity = "0.5";
    setTimeout(() => {
      el.textContent = value;
      el.style.transform = "translateY(0)";
      el.style.opacity = "1";
    }, 150);
  }

  function tick() {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      if (daysEl) daysEl.textContent = "00";
      if (hoursEl) hoursEl.textContent = "00";
      if (minutesEl) minutesEl.textContent = "00";
      if (secondsEl) secondsEl.textContent = "00";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    updateDigit(daysEl, String(days).padStart(2, "0"));
    updateDigit(hoursEl, String(hours).padStart(2, "0"));
    updateDigit(minutesEl, String(minutes).padStart(2, "0"));
    updateDigit(secondsEl, String(seconds).padStart(2, "0"));
  }

  tick();
  setInterval(tick, 1000);
}

function initCalendarButton() {
  const btn = document.getElementById("btn-calendar");
  if (!btn) return;

  btn.addEventListener("click", () => {
    // 10:30 AM - 2:00 PM IST on Dec 23, 2026 => 05:00 - 08:30 UTC
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Ashik & Nedha Wedding//EN",
      "BEGIN:VEVENT",
      "DTSTART:20261223T050000Z",
      "DTEND:20261223T083000Z",
      "SUMMARY:Ashik & Nedha Nikkah Ceremony",
      "DESCRIPTION:Wedding ceremony of Ashik Poolat and Nedha Aranhikkal at AV Event Hall Edavanna, Kunduthode, Edavanna.",
      "LOCATION:AV Event Hall Edavanna, Kunduthode, Edavanna, Kerala 676541",
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ashik-nedha-wedding.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute("href"));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function initCornerParallax() {
  const corners = document.querySelectorAll(".hero__corner");
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      corners.forEach((corner) => {
        corner.style.transform = `translate(0, ${y * 0.05}px)`;
      });
    },
    { passive: true }
  );
}

// Background Music via YouTube Iframe API
let ytPlayer = null;
window.onYouTubeIframeAPIReady = function () {
  ytPlayer = new YT.Player("yt-player", {
    height: "0",
    width: "0",
    videoId: "ivrumxRUz_Y",
    playerVars: {
      autoplay: 0,
      controls: 0,
      start: 0,
      end: 30,
      loop: 1,
      playlist: "ivrumxRUz_Y",
    },
    events: {
      onStateChange(e) {
        const bars = document.getElementById("music-bars");
        const btn = document.getElementById("music-btn");
        if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
          bars?.classList.remove("playing");
          btn?.classList.remove("playing");
        } else if (e.data === YT.PlayerState.PLAYING) {
          bars?.classList.add("playing");
          btn?.classList.add("playing");
        }
      },
    },
  });
};

function initMusic() {
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  const firstScript = document.getElementsByTagName("script")[0];
  firstScript.parentNode.insertBefore(tag, firstScript);

  setTimeout(() => {
    const musicBtn = document.getElementById("music-btn");

    document.body.addEventListener(
      "click",
      () => {
        if (ytPlayer && ytPlayer.playVideo && ytPlayer.getPlayerState() !== YT.PlayerState.PLAYING) {
          ytPlayer.playVideo();
        }
      },
      { once: true }
    );

    if (musicBtn) {
      musicBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!ytPlayer || !ytPlayer.getPlayerState) return;
        const state = ytPlayer.getPlayerState();
        if (state === YT.PlayerState.PLAYING) {
          ytPlayer.pauseVideo();
        } else {
          ytPlayer.playVideo();
        }
      });
    }
  }, 800);
}

document.addEventListener("DOMContentLoaded", () => {
  initEnvelope();
  initDateCard();
  initCalendarButton();
  initSmoothScroll();
  initCornerParallax();
  initCountdown();
  initMusic();
});
