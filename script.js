// Start the homepage at the hero instead of inheriting an old in-app-browser
// scroll position or a stale section hash (common in embedded VK browsers).
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function resetInitialScrollPosition() {
  // This is a portfolio homepage: a fresh visit should always start at the hero.
  // Remove stale hashes such as #menu that embedded browsers can retain between visits.
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  const goToHero = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  goToHero();
  requestAnimationFrame(() => {
    goToHero();
    requestAnimationFrame(goToHero);
  });

  // VK and other embedded browsers may restore their saved scroll offset after pageshow.
  // A short, bounded retry handles that without interfering with normal later scrolling.
  window.setTimeout(goToHero, 150);
  window.setTimeout(goToHero, 450);
}

window.addEventListener('pageshow', resetInitialScrollPosition);

const body = document.body;
const themeButton = document.querySelector('.theme-toggle');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const dialog = document.querySelector('.order-dialog');
const itemsNode = document.querySelector('.order-items');
const emptyNode = document.querySelector('.empty-order');
const totalNode = document.querySelector('.order-total b');
const countNode = document.querySelector('.cart-count');
const toast = document.querySelector('.toast');
const order = new Map();
let toastTimer;
body.classList.add('motion-ready');

let savedTheme = null;
try {
  savedTheme = localStorage.getItem('morrow-theme');
} catch {
  // Тема останется доступна до перезагрузки, если браузер запретил хранилище.
}
if (savedTheme === 'dark') body.classList.add('dark');
updateThemeButton();

themeButton.addEventListener('click', () => {
  body.classList.toggle('dark');
  const theme = body.classList.contains('dark') ? 'dark' : 'light';
  try {
    localStorage.setItem('morrow-theme', theme);
  } catch {
    // Переключение темы работает и без сохранения настройки.
  }
  updateThemeButton();
});

function updateThemeButton() {
  const dark = body.classList.contains('dark');
  themeButton.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
  document.querySelector('meta[name="theme-color"]').content = dark ? '#24241f' : '#f3efe5';
}

menuButton.addEventListener('click', () => {
  const opening = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(opening));
  menuButton.setAttribute('aria-label', opening ? 'Закрыть меню' : 'Открыть меню');
  nav.classList.toggle('open', opening);
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMobileNav));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMobileNav();
});
function closeMobileNav() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
  nav.classList.remove('open');
}

const revealNodes = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealNodes.forEach((node) => revealObserver.observe(node));
} else {
  revealNodes.forEach((node) => node.classList.add('is-visible'));
}

const storyPhoto = document.querySelector('.story-photo img');
const desktopMotion = window.matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)');
if (storyPhoto && desktopMotion.matches) {
  let parallaxFrame = 0;
  const updateStoryPhoto = () => {
    if (parallaxFrame) return;
    parallaxFrame = window.requestAnimationFrame(() => {
      const bounds = storyPhoto.parentElement.getBoundingClientRect();
      const offset = Math.max(-18, Math.min(18, (bounds.top + bounds.height / 2 - window.innerHeight / 2) * -0.035));
      storyPhoto.style.transform = `translate3d(0, ${offset}px, 0)`;
      parallaxFrame = 0;
    });
  };
  window.addEventListener('scroll', updateStoryPhoto, { passive: true });
  updateStoryPhoto();
}

document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach((filter) => {
      const selected = filter === button;
      filter.classList.toggle('active', selected);
      filter.setAttribute('aria-pressed', String(selected));
    });
    const category = button.dataset.category;
    document.querySelectorAll('.menu-items .product-card').forEach((card) => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
    });
  });
});

document.querySelectorAll('[data-add]').forEach((button) => {
  button.addEventListener('click', () => {
    const { add: name, price } = button.dataset;
    const current = order.get(name) || { price: Number(price), quantity: 0 };
    current.quantity += 1;
    order.set(name, current);
    renderOrder();
    showToast(`${name} добавлен в заказ`);
  });
});

document.querySelectorAll('[data-open-order]').forEach((button) => button.addEventListener('click', () => dialog.showModal()));
document.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

function renderOrder() {
  itemsNode.replaceChildren();
  let total = 0;
  let count = 0;
  order.forEach(({ price, quantity }, name) => {
    total += price * quantity;
    count += quantity;
    const row = document.createElement('div');
    row.className = 'order-row';
    const label = document.createElement('strong');
    label.textContent = name;
    const controls = document.createElement('div');
    controls.className = 'quantity';
    const minus = document.createElement('button');
    minus.type = 'button'; minus.textContent = '-'; minus.setAttribute('aria-label', `Убрать один: ${name}`);
    const quantityText = document.createElement('span'); quantityText.textContent = String(quantity);
    const plus = document.createElement('button');
    plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', `Добавить ещё: ${name}`);
    minus.addEventListener('click', () => changeQuantity(name, -1));
    plus.addEventListener('click', () => changeQuantity(name, 1));
    controls.append(minus, quantityText, plus);
    const subtotal = document.createElement('span'); subtotal.textContent = `${price * quantity} ₽`;
    row.append(label, controls, subtotal);
    itemsNode.append(row);
  });
  emptyNode.hidden = count > 0;
  countNode.textContent = String(count);
  countNode.setAttribute('aria-label', `Позиций в заказе: ${count}`);
  totalNode.textContent = `${total.toLocaleString('ru-RU')} ₽`;
}

function changeQuantity(name, amount) {
  const entry = order.get(name);
  if (!entry) return;
  entry.quantity += amount;
  if (entry.quantity <= 0) order.delete(name);
  renderOrder();
}

document.querySelector('.order-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.querySelector('.order-status');
  if (!order.size) {
    status.textContent = 'Сначала добавь что-нибудь из меню.';
    return;
  }
  const data = new FormData(event.currentTarget);
  const lines = [...order].map(([name, item]) => `${name} × ${item.quantity} — ${item.price * item.quantity} ₽`);
  const total = [...order.values()].reduce((sum, item) => sum + item.price * item.quantity, 0);
  const text = `Заказ Morrow Coffee\nИмя: ${data.get('name')}\nТелефон: ${data.get('phone')}\n${lines.join('\n')}\nИтого: ${total} ₽`;
  const copyField = document.querySelector('.order-copy-text');
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = 'Заказ скопирован. Покажи его бариста при визите.';
  } catch {
    copyField.value = text;
    copyField.hidden = false;
    copyField.focus();
    copyField.select();
    status.textContent = 'Автокопирование недоступно. Текст заказа выделен — скопируй его и покажи бариста.';
  }
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}
