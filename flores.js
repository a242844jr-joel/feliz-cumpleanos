// ============================================
//  FLORES.JS — Animaciones & Interacciones
// ============================================

// ── 1. PARTICLE CANVAS (Stars + floating petals) ──────────────
const canvas = document.getElementById('particleCanvas');
const ctx    = canvas ? canvas.getContext('2d') : null;

let particles = [];
let W, H;

function resizeCanvas() {
  if (!canvas) return;
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}

window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });
resizeCanvas();

// Star particle class
class Star {
  constructor() { this.reset(); }
  reset() {
    this.x     = Math.random() * W;
    this.y     = Math.random() * H;
    this.r     = Math.random() * 2 + 0.4;
    this.alpha = Math.random() * 0.6 + 0.2;
    this.speed = Math.random() * 0.3 + 0.05;
    this.twinkle = Math.random() * Math.PI * 2;
    this.color = Math.random() > 0.7 ? '#FFE000' : '#ffffff';
  }
  update() {
    this.twinkle += 0.04;
    this.alpha = 0.3 + 0.5 * Math.abs(Math.sin(this.twinkle));
    this.y -= this.speed;
    if (this.y < -5) { this.y = H + 5; this.x = Math.random() * W; }
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle   = this.color;
    ctx.shadowBlur  = 8;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Floating petal particle class
class Petal {
  constructor() { this.reset(true); }
  reset(init = false) {
    this.x    = Math.random() * W;
    this.y    = init ? Math.random() * H : H + 20;
    this.size = Math.random() * 12 + 6;
    this.vx   = (Math.random() - 0.5) * 1.2;
    this.vy   = -(Math.random() * 1.4 + 0.5);
    this.rot  = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.06;
    this.alpha= Math.random() * 0.5 + 0.2;
    this.emoji = ['🌸','🌻','🌼','🌺','🌷','💛','✨'][Math.floor(Math.random()*7)];
  }
  update() {
    this.x  += this.vx + Math.sin(Date.now()*0.001 + this.y)*0.3;
    this.y  += this.vy;
    this.rot += this.rotSpeed;
    if (this.y < -30) this.reset();
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.font        = `${this.size}px serif`;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.fillText(this.emoji, -this.size/2, this.size/2);
    ctx.restore();
  }
}

function initParticles() {
  particles = [];
  const starCount  = Math.min(Math.floor(W * H / 6000), 200);
  const petalCount = Math.min(Math.floor(W * H / 25000), 30);
  for (let i = 0; i < starCount;  i++) particles.push(new Star());
  for (let i = 0; i < petalCount; i++) particles.push(new Petal());
}

function animateParticles() {
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

// ── 2. FLOATING SVG FLOWERS (DOM layer) ───────────────────────
const flowerEmojis = ['🌻','🌸','🌼','🌺','🌷','💐','🌹','🏵️','💛','✨','⭐','🌟'];
const flowerLayer  = document.getElementById('flowersLayer');

function spawnFloatingFlower() {
  if (!flowerLayer) return;
  const el = document.createElement('div');
  el.className = 'floating-flower';

  const emoji    = flowerEmojis[Math.floor(Math.random() * flowerEmojis.length)];
  const size     = Math.random() * 30 + 18;
  const left     = Math.random() * 100;
  const duration = Math.random() * 14 + 10;
  const delay    = Math.random() * 4;

  el.innerHTML   = emoji;
  el.style.cssText = `
    left: ${left}%;
    bottom: -5%;
    font-size: ${size}px;
    animation-duration: ${duration}s;
    animation-delay: ${delay}s;
  `;

  flowerLayer.appendChild(el);
  setTimeout(() => el.remove(), (duration + delay) * 1000 + 2000);
}

// Spawn flowers continuously
setInterval(spawnFloatingFlower, 700);
// Initial burst
for (let i = 0; i < 12; i++) {
  setTimeout(spawnFloatingFlower, i * 200);
}

// ── 3. SCROLL REVEAL ──────────────────────────────────────────
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

// ── 4. PARALLAX on mouse move ─────────────────────────────────
document.addEventListener('mousemove', e => {
  const cx = (e.clientX / window.innerWidth  - 0.5) * 20;
  const cy = (e.clientY / window.innerHeight - 0.5) * 20;
  document.querySelectorAll('.bg-space').forEach(el => {
    el.style.transform = `translate(${cx * 0.5}px, ${cy * 0.5}px) scale(1.05)`;
  });
});

// ── 5. CLICK RIPPLE effect ────────────────────────────────────
document.addEventListener('click', e => {
  const ripple = document.createElement('div');
  ripple.className = 'click-ripple';
  ripple.style.left = e.clientX + 'px';
  ripple.style.top  = e.clientY + 'px';
  document.body.appendChild(ripple);
  setTimeout(() => ripple.remove(), 800);
});

// ── 6. CONFETTI / PÉTALO burst ────────────────────────────────
function launchConfetti() {
  const emojis = ['🌸','🌻','🌼','🌺','🌷','💛','💖','✨','⭐','🎉'];
  for (let i = 0; i < 40; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.style.cssText = `
        position:fixed;
        left: ${Math.random()*100}vw;
        top: -30px;
        font-size: ${Math.random()*20+14}px;
        z-index: 9998;
        pointer-events: none;
        transition: transform ${Math.random()*2+1.5}s ease, opacity ${Math.random()*1+1}s ease;
        transform: translateY(0) rotate(0deg);
      `;
      el.innerHTML = emojis[Math.floor(Math.random() * emojis.length)];
      document.body.appendChild(el);

      requestAnimationFrame(() => {
        el.style.transform = `translateY(${window.innerHeight + 50}px) rotate(${Math.random()*720-360}deg)`;
        el.style.opacity   = '0';
      });
      setTimeout(() => el.remove(), 3500);
    }, i * 60);
  }
}

function launchStars() {
  const emojis = ['⭐','🌟','💫','✨','💥','🎇','🎆'];
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;

  for (let i = 0; i < 30; i++) {
    const el = document.createElement('div');
    const angle = (i / 30) * Math.PI * 2;
    const dist  = Math.random() * 250 + 80;
    el.style.cssText = `
      position:fixed;
      left: ${cx}px;
      top: ${cy}px;
      font-size: ${Math.random()*18+10}px;
      z-index: 9998;
      pointer-events: none;
      transition: transform 1.4s cubic-bezier(0.25,0.46,0.45,0.94), opacity 1.2s ease;
      transform: translate(-50%,-50%);
    `;
    el.innerHTML = emojis[Math.floor(Math.random() * emojis.length)];
    document.body.appendChild(el);

    requestAnimationFrame(() => {
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      el.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.5)`;
      el.style.opacity   = '0';
    });
    setTimeout(() => el.remove(), 1600);
  }
}

// ── 7. HEART item hover sparkle ───────────────────────────────
document.querySelectorAll('.heart-item').forEach(el => {
  el.addEventListener('mouseenter', function() {
    const rect = this.getBoundingClientRect();
    const sparkle = document.createElement('div');
    sparkle.style.cssText = `
      position:fixed;
      left:${rect.left + rect.width/2}px;
      top:${rect.top}px;
      font-size:1.2rem;
      pointer-events:none;
      z-index:9999;
      animation: rippleOut 0.6s ease forwards;
    `;
    sparkle.innerHTML = '✨';
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 650);
  });
});

// ── 8. Scroll-based title scale ───────────────────────────────
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  const title   = document.querySelector('.rainbow-title');
  if (title) {
    const scale = Math.max(0.6, 1 - scrollY * 0.0006);
    const opac  = Math.max(0, 1 - scrollY * 0.002);
    title.style.transform = `scale(${scale})`;
    title.style.opacity   = opac;
  }
});

// ── 9. Auto-spawn confetti on page load ───────────────────────
setTimeout(() => {
  for (let i = 0; i < 15; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.style.cssText = `
        position:fixed;
        left:${Math.random()*100}%;
        top:-10%;
        font-size:${Math.random()*22+14}px;
        z-index:9998;
        pointer-events:none;
        animation: floatFlower ${Math.random()*6+6}s linear forwards;
      `;
      el.innerHTML = ['🌻','💛','✨','🌟','💖'][Math.floor(Math.random()*5)];
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 12000);
    }, i * 300);
  }
}, 1500);
