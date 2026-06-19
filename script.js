/* =========================================================
   Misión: Invitación 💖  —  primer mes con Shadde
   ========================================================= */

/* ---------- Corazones flotantes de fondo ---------- */
(function floatingHearts() {
  const container = document.getElementById('hearts');
  const emojis = ['💖', '💕', '💗', '💘', '🩷', '💞'];
  const COUNT = 16;
  for (let i = 0; i < COUNT; i++) {
    const h = document.createElement('span');
    h.textContent = emojis[i % emojis.length];
    h.style.left = Math.random() * 100 + 'vw';
    h.style.fontSize = 0.9 + Math.random() * 1.6 + 'rem';
    h.style.animationDuration = 7 + Math.random() * 9 + 's';
    h.style.animationDelay = -Math.random() * 12 + 's';
    container.appendChild(h);
  }
})();

/* ---------- Datos de la cita ---------- */
const ACTIVITIES = [
  { key: 'bolos',    ico: '🎳', title: 'Bolos',    desc: 'Como aquella vez, a ver quién gana ahora 😄💪' },
  { key: 'cine',     ico: '🎬', title: 'Cine',     desc: 'Una peli juntos, tu mano en la mía 🍿❤️' },
  { key: 'pintura',  ico: '🎨', title: 'Pintura',  desc: 'Pintar nuestro momento, con colores como tú 🌈' },
  { key: 'baile',    ico: '💃', title: 'Baile',    desc: 'Bailar pegaditos, solo tú y yo 🎶' },
  { key: 'caminata', ico: '🚶', title: 'Caminata', desc: 'Una caminata para cerrar el día, hablando de todo 🌙' },
];
// El orden en la ruleta (segmentos) coincide con el HTML / conic-gradient
const WHEEL_ORDER = ['bolos', 'cine', 'pintura', 'baile', 'caminata'];

/* ---------- Pantallas ---------- */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  el.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* =========================================================
   PANTALLA 1 — LOGIN
   ========================================================= */
const loginForm = document.getElementById('login-form');
const nameInput = document.getElementById('name-input');
const loginMsg  = document.getElementById('login-msg');
const loginCard = document.querySelector('.login-card');

// Nombres aceptados (sin tildes, en minúsculas). Tolerante a variaciones.
const VALID_NAMES = ['shadde', 'shade'];

function normalize(str) {
  return str
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, ''); // quita tildes
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const value = normalize(nameInput.value);

  if (!value) {
    setLoginMsg('Escribe un nombre 💗', 'error');
    return;
  }

  if (VALID_NAMES.includes(value)) {
    setLoginMsg('¡Correcto! Ese es el nombre más lindo del mundo 💖', 'ok');
    setTimeout(() => {
      showScreen('roulette-screen');
      buildCards();
    }, 900);
  } else {
    setLoginMsg('Mmm... ese no es el nombre más lindo del mundo 🥺 inténtalo otra vez', 'error');
    loginCard.classList.remove('shake');
    void loginCard.offsetWidth; // reinicia la animación
    loginCard.classList.add('shake');
  }
});

function setLoginMsg(text, type) {
  loginMsg.textContent = text;
  loginMsg.className = 'login-msg ' + (type || '');
}

/* =========================================================
   PANTALLA 2 — RULETA
   ========================================================= */
const wheel    = document.getElementById('wheel');
const spinBtn  = document.getElementById('spin-btn');
const progress = document.getElementById('progress');
const cardsGrid = document.getElementById('cards-grid');

const SEG = 360 / WHEEL_ORDER.length; // 72°
let currentRotation = 0;
let spinning = false;
const revealed = new Set();

/* Construye las tarjetas de actividades (bloqueadas al inicio) */
function buildCards() {
  if (cardsGrid.childElementCount) return; // ya construidas
  ACTIVITIES.forEach(act => {
    const el = document.createElement('div');
    el.className = 'activity';
    el.id = 'card-' + act.key;
    el.innerHTML = `
      <span class="ico">${act.ico}</span>
      <h3>???</h3>
      <p class="locked-hint">Gira para descubrir</p>
    `;
    cardsGrid.appendChild(el);
  });
}

/* Revela visualmente una actividad */
function revealActivity(key) {
  const act = ACTIVITIES.find(a => a.key === key);
  const el = document.getElementById('card-' + key);
  if (!el || revealed.has(key)) return;
  revealed.add(key);
  el.classList.add('revealed');
  el.innerHTML = `
    <span class="ico">${act.ico}</span>
    <h3>${act.title}</h3>
    <p>${act.desc}</p>
  `;
  progress.textContent = `${revealed.size} / ${ACTIVITIES.length} momentos descubiertos`;

  if (revealed.size === ACTIVITIES.length) {
    progress.textContent = '¡Descubriste toda la cita! 💞';
    spinBtn.textContent = 'Ver mi mensaje 💌';
    spinBtn.classList.add('go-final');
  }
}

/* Gira la ruleta hacia el siguiente segmento no descubierto */
spinBtn.addEventListener('click', () => {
  if (spinning) return;

  // Si ya está todo descubierto, el botón lleva al mensaje final
  if (revealed.size === ACTIVITIES.length) {
    showScreen('final-screen');
    return;
  }

  // Elige al azar un segmento aún no revelado
  const pending = WHEEL_ORDER
    .map((key, idx) => ({ key, idx }))
    .filter(o => !revealed.has(o.key));
  const choice = pending[Math.floor(Math.random() * pending.length)];

  spinning = true;
  spinBtn.disabled = true;

  // Ángulo del centro del segmento (medido en sentido horario desde arriba)
  const centerAngle = choice.idx * SEG + SEG / 2;
  // Rotación base para llevar ese centro bajo el puntero (arriba)
  const base = (360 - centerAngle) % 360;
  // Pequeño "jitter" para que no caiga siempre exacto al centro
  const jitter = (Math.random() - 0.5) * (SEG * 0.5);
  const fullSpins = 5;

  let newRotation =
    currentRotation - (currentRotation % 360) + base + jitter + fullSpins * 360;
  if (newRotation <= currentRotation) newRotation += 360;
  currentRotation = newRotation;

  wheel.style.transform = `rotate(${currentRotation}deg)`;

  const onDone = () => {
    wheel.removeEventListener('transitionend', onDone);
    revealActivity(choice.key);
    spinning = false;
    spinBtn.disabled = false;
  };
  wheel.addEventListener('transitionend', onDone);
});

/* =========================================================
   PANTALLA 3 — MENSAJE FINAL + CONFETI
   ========================================================= */
const celebrateBtn = document.getElementById('celebrate-btn');

celebrateBtn.addEventListener('click', () => {
  launchConfetti();
  celebrateBtn.textContent = 'Te amo 💖🎉';
});

// Lanza confeti al entrar a la pantalla final
const finalScreen = document.getElementById('final-screen');
const finalObserver = new MutationObserver(() => {
  if (finalScreen.classList.contains('active')) {
    launchConfetti();
  }
});
finalObserver.observe(finalScreen, { attributes: true, attributeFilter: ['class'] });

function launchConfetti() {
  const colors = ['#ff6b9d', '#a06bff', '#ffb4a2', '#ff9ec4', '#c89bff', '#ffd700'];
  const COUNT = 90;
  for (let i = 0; i < COUNT; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[Math.floor(Math.random() * colors.length)];
    c.style.animationDuration = 2.5 + Math.random() * 2 + 's';
    c.style.animationDelay = Math.random() * 0.6 + 's';
    if (Math.random() > 0.5) c.style.borderRadius = '50%';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 5000);
  }
}
