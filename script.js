document.documentElement.classList.add('js');

/* Año dinámico */
document.getElementById('year').textContent = new Date().getFullYear();

/* Menú hamburguesa */
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
}
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* Animaciones al hacer scroll */
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.15 });
  items.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(el); });
} else {
  items.forEach(el => el.classList.add('in'));
}

/* Toast */
const toast = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

/* Copiar correo */
document.getElementById('copy').addEventListener('click', async () => {
  const email = document.getElementById('mail').textContent.trim();
  try {
    await navigator.clipboard.writeText(email);
  } catch (e) {
    const t = document.createElement('textarea');
    t.value = email; document.body.appendChild(t); t.select();
    document.execCommand('copy'); t.remove();
  }
  showToast('Correo copiado');
});

/* Formulario: validación + envío a Formspree */
const form = document.getElementById('form');
const statusEl = document.getElementById('status');
const sendBtn = document.getElementById('send');

const rules = {
  nombre: v => v.trim().length >= 2 ? '' : 'Escribe tu nombre.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Escribe un correo válido.',
  mensaje: v => v.trim().length >= 10 ? '' : 'Cuéntanos un poco más (mínimo 10 caracteres).'
};

function check(name) {
  const field = form.elements[name];
  const msg = rules[name](field.value);
  form.querySelector(`.err[data-for="${name}"]`).textContent = msg;
  field.classList.toggle('invalid', !!msg);
  return !msg;
}
Object.keys(rules).forEach(n => form.elements[n].addEventListener('blur', () => check(n)));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.className = 'status';
  statusEl.textContent = '';
  const valid = Object.keys(rules).map(check).every(Boolean);
  if (!valid) { statusEl.classList.add('bad'); statusEl.textContent = 'Revisa los campos marcados.'; return; }

  if (form.action.includes('TU_ID_AQUI')) {
    statusEl.classList.add('bad');
    statusEl.textContent = 'Falta configurar el endpoint de Formspree en el formulario.';
    return;
  }

  sendBtn.disabled = true;
  sendBtn.textContent = 'Enviando...';
  try {
    const res = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) throw new Error('fallo');
    form.reset();
    statusEl.classList.add('ok');
    statusEl.textContent = '¡Mensaje enviado! Te responderemos pronto.';
    showToast('Mensaje enviado');
  } catch (err) {
    statusEl.classList.add('bad');
    statusEl.textContent = 'No se pudo enviar. Inténtalo de nuevo o escríbenos por correo.';
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = 'Enviar mensaje';
  }
});
