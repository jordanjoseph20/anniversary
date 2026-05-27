/* =============================================================
   ANNIVERSARY WEBSITE — script.js
   Features: loading, canvas hearts, enter transition,
   scroll reveals, typewriter, click hearts, music toggle,
   surprise overlay
   ============================================================= */

// ── Loading Screen ──────────────────────────────────────────
window.addEventListener('load', () => {
  // Wait for loading bar animation (~1.9s) then fade out
  setTimeout(() => {
    const loader = document.getElementById('loading-screen');
    loader.classList.add('fade-out');
    setTimeout(() => loader.remove(), 900);
  }, 2000);
});

// ── Canvas: Floating Hearts & Stars ────────────────────────
const canvas  = document.getElementById('bg-canvas');
const ctx     = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const SYMBOLS = ['♡', '✦', '✧', '˚', '·', '❀', '✿', '⋆'];

class Particle {
  constructor() { this.reset(true); }

  reset(initial = false) {
    this.x     = Math.random() * canvas.width;
    this.y     = initial ? Math.random() * canvas.height : canvas.height + 20;
    this.size  = Math.random() * 14 + 7;
    this.speed = Math.random() * 0.5 + 0.2;
    this.drift = (Math.random() - 0.5) * 0.4;
    this.alpha = Math.random() * 0.35 + 0.08;
    this.symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    this.hue   = Math.random() * 30 + 340; // pinks/roses
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.015;
  }

  update() {
    this.y        -= this.speed;
    this.x        += this.drift;
    this.rotation += this.rotSpeed;
    if (this.y < -30) this.reset();
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.font        = `${this.size}px serif`;
    ctx.fillStyle   = `hsl(${this.hue}, 75%, 72%)`;
    ctx.textAlign   = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.symbol, 0, 0);
    ctx.restore();
  }
}

// Create initial particles
for (let i = 0; i < 55; i++) particles.push(new Particle());

function animateCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animateCanvas);
}

animateCanvas();

// ── Enter Button ────────────────────────────────────────────
function enterSite() {
  const landing = document.getElementById('landing');
  const main    = document.getElementById('main-content');
  const musicBtn = document.getElementById('music-btn');

  landing.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
  landing.style.opacity    = '0';
  landing.style.transform  = 'scale(0.97)';

  setTimeout(() => {
    landing.style.display = 'none';
    main.classList.remove('hidden');
    musicBtn.classList.remove('hidden');

    // Try to play music (may be blocked by browser autoplay policy)
    tryPlayMusic();

    // Trigger first visible sections
    checkScroll();
  }, 700);
}

// ── Music ────────────────────────────────────────────────────
const audio    = document.getElementById('bg-music');
let isPlaying  = false;

function tryPlayMusic() {
  /* ============================================================
     SONG SETUP:
     1. Add your .mp3 file to a folder called "music/" next to index.html
     2. Change the <source src="music/song.mp3"> in the HTML
     3. The audio will try to autoplay; if blocked, the user can
        tap the 🎵 button in the bottom-right corner.
     ============================================================ */
  audio.volume = 0.45;
  const playPromise = audio.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => { isPlaying = true; updateMusicBtn(); })
      .catch(() => {
        // Autoplay blocked — user can tap the button
        isPlaying = false;
        updateMusicBtn();
      });
  }
}

function toggleMusic() {
  if (isPlaying) {
    audio.pause();
    isPlaying = false;
  } else {
    audio.play();
    isPlaying = true;
  }
  updateMusicBtn();
}

function updateMusicBtn() {
  const btn  = document.getElementById('music-btn');
  const icon = document.getElementById('music-icon');
  if (isPlaying) {
    icon.textContent = '🎵';
    btn.classList.add('playing');
    btn.title = 'Pause music';
  } else {
    icon.textContent = '🔇';
    btn.classList.remove('playing');
    btn.title = 'Play music';
  }
}

// ── Scroll Reveal ───────────────────────────────────────────
function checkScroll() {
  const sections = document.querySelectorAll('.section');
  const vh = window.innerHeight;

  sections.forEach(sec => {
    const rect = sec.getBoundingClientRect();
    if (rect.top < vh * 0.88) {
      sec.classList.add('visible');
      // Trigger message animations when message section is visible
      if (sec.id === 'message') startMessageAnimations();
    }
  });
}

window.addEventListener('scroll', checkScroll, { passive: true });

// ── Typewriter Effect ───────────────────────────────────────
let typewriterDone = false;

function startMessageAnimations() {
  if (typewriterDone) return;
  typewriterDone = true;

  const el       = document.getElementById('typewriter-text');
  const fullText = el.textContent.trim();
  el.textContent = '';
  el.style.opacity = '1';

  let i = 0;
  const interval = setInterval(() => {
    el.textContent += fullText[i];
    i++;
    if (i >= fullText.length) {
      clearInterval(interval);
      // Fade in body paragraphs after typewriter
      setTimeout(() => {
        document.querySelectorAll('.fade-in-para').forEach((p, idx) => {
          setTimeout(() => p.classList.add('revealed'), idx * 400);
        });
      }, 400);
    }
  }, 36);
}

// ── Click Hearts ─────────────────────────────────────────────
const HEART_SYMBOLS = ['💕', '💗', '🌸', '✨', '💖', '❀', '✦', '💝'];

document.addEventListener('click', (e) => {
  // Don't spawn on buttons / interactive elements
  if (e.target.closest('button, a, input')) return;
  spawnClickHeart(e.clientX, e.clientY);
  // 50% chance to also add a sparkle
  if (Math.random() > 0.5) spawnSparkle(e.clientX, e.clientY);
});

function spawnClickHeart(x, y) {
  const el = document.createElement('span');
  el.className = 'click-heart';
  el.textContent = HEART_SYMBOLS[Math.floor(Math.random() * HEART_SYMBOLS.length)];
  el.style.left = x - 12 + 'px';
  el.style.top  = y - 12 + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

function spawnSparkle(x, y) {
  const offsets = [
    [-16, -20], [16, -20], [-22, 0], [22, 0], [-14, 18], [14, 18]
  ];
  offsets.forEach(([ox, oy]) => {
    const el = document.createElement('span');
    el.className = 'sparkle';
    el.textContent = Math.random() > 0.5 ? '✦' : '✧';
    el.style.left = (x + ox) + 'px';
    el.style.top  = (y + oy) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  });
}

// ── Surprise Overlay ─────────────────────────────────────────
function revealSurprise() {
  document.getElementById('surprise-overlay').classList.remove('hidden');
  // Spawn a burst of hearts
  for (let i = 0; i < 10; i++) {
    setTimeout(() => {
      spawnClickHeart(
        Math.random() * window.innerWidth,
        Math.random() * window.innerHeight
      );
    }, i * 80);
  }
}

function closeSurprise() {
  document.getElementById('surprise-overlay').classList.add('hidden');
}

// Close on overlay background click
document.getElementById('surprise-overlay').addEventListener('click', function(e) {
  if (e.target === this) closeSurprise();
});

// ── Touch: prevent long-press context menu on mobile ─────────
document.addEventListener('touchstart', (e) => {
  if (e.target.closest('.polaroid, .note')) {
    e.target.style.webkitUserSelect = 'none';
  }
}, { passive: true });
