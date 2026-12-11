'use strict';

(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const root = document.documentElement;
  const baseTitle = document.title;

  const topics = $$('.topic');
  const catalog = $('#catalog');
  const grid = $('#topic-grid');
  const catalogEmpty = $('#catalog-empty');
  const topicView = $('#topic-view');
  const topicCount = $('#topic-count');
  const prevBtn = $('#prev-topic');
  const nextBtn = $('#next-topic');
  const search = $('#topic-search');
  const searchCount = $('#search-count');

  const groups = [
    [1, 5, 'Основы'],
    [6, 9, 'Практика'],
    [10, 14, 'Типы данных'],
    [15, 21, 'Переменные и циклы'],
    [22, 24, 'Объекты Excel'],
  ];

  const groupOf = (num) => {
    const found = groups.find(([from, to]) => num >= from && num <= to);
    return found ? found[2] : '';
  };

  const plural = (n) => {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'тема';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'темы';
    return 'тем';
  };

  /* Тема оформления */
  const themeToggle = $('#theme-toggle');
  const themeMeta = $('meta[name="theme-color"]');

  const syncTheme = () => {
    const dark = root.dataset.theme === 'dark';
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#0b1410' : '#107c41');
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
    }
  };

  try {
    const saved = localStorage.getItem('vba-theme');
    if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  } catch (error) { /* тема по умолчанию — светлая */ }
  syncTheme();

  themeToggle?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('vba-theme', root.dataset.theme); } catch (error) { /* игнорируем */ }
    syncTheme();
  });

  /* Каталог тем */
  const cards = topics.map((section) => {
    const num = Number(section.id.replace('tema-', ''));
    const title = $('h2', section).textContent.trim();
    const img = $('.figure img', section);

    const card = document.createElement('a');
    card.className = 'topic-card';
    card.href = `#${section.id}`;
    card.dataset.title = `${num}. ${title}`.toLowerCase();

    const thumb = document.createElement('span');
    thumb.className = 'topic-card__thumb';
    if (img) {
      const picture = document.createElement('img');
      picture.src = img.getAttribute('src');
      picture.alt = '';
      picture.loading = 'lazy';
      picture.width = 480;
      picture.height = 270;
      thumb.append(picture);
    }

    const body = document.createElement('span');
    body.className = 'topic-card__body';

    const number = document.createElement('span');
    number.className = 'topic-card__num';
    number.textContent = String(num).padStart(2, '0');

    const heading = document.createElement('span');
    heading.className = 'topic-card__title';
    heading.textContent = title;

    const tag = document.createElement('span');
    tag.className = 'topic-card__tag';
    tag.textContent = groupOf(num);

    body.append(number, heading, tag);
    card.append(thumb, body);
    return card;
  });

  grid.append(...cards);

  const filterCards = () => {
    const query = search.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach((card) => {
      const match = query === '' || card.dataset.title.includes(query);
      card.hidden = !match;
      if (match) visible += 1;
    });

    searchCount.textContent = query === ''
      ? `${cards.length} ${plural(cards.length)}`
      : `Найдено: ${visible} из ${cards.length}`;
    catalogEmpty.hidden = !(query !== '' && visible === 0);
  };

  search.addEventListener('input', filterCards);

  /* Переключение каталог / тема */
  let current = 0;

  const showCatalog = () => {
    topics.forEach((section) => section.classList.remove('is-active'));
    document.body.dataset.view = 'catalog';
    catalog.hidden = false;
    topicView.hidden = true;
    current = 0;
    document.title = baseTitle;
  };

  const showTopic = (num) => {
    const section = topics.find((item) => item.id === `tema-${num}`);
    if (!section) {
      showCatalog();
      return;
    }

    current = num;
    topics.forEach((item) => item.classList.toggle('is-active', item === section));
    document.body.dataset.view = 'topic';
    catalog.hidden = true;
    topicView.hidden = false;
    topicCount.textContent = `${num} / ${topics.length}`;
    prevBtn.disabled = num === 1;
    nextBtn.disabled = num === topics.length;
    document.title = `${$('h2', section).textContent.trim()} — СРС 2 | Мустакимов Исмаил`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const route = () => {
    const match = location.hash.match(/^#tema-(\d+)$/);
    if (match) {
      showTopic(Number(match[1]));
      return;
    }
    showCatalog();
    if (location.hash === '#catalog') catalog.scrollIntoView({ block: 'start' });
  };

  window.addEventListener('hashchange', route);
  route();

  prevBtn.addEventListener('click', () => {
    if (current > 1) location.hash = `#tema-${current - 1}`;
  });

  nextBtn.addEventListener('click', () => {
    if (current > 0 && current < topics.length) location.hash = `#tema-${current + 1}`;
  });

  /* Увеличение иллюстраций */
  const modal = $('#img-modal');
  const modalImg = $('#modal-img');
  const modalCaption = $('#modal-caption');
  const modalClose = $('.modal__close', modal);
  let lastFocus = null;

  const openModal = (img, caption) => {
    modalImg.src = img.currentSrc || img.src;
    modalImg.alt = img.alt || '';
    modalCaption.textContent = caption || '';
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('is-locked');
    modalClose.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove('is-locked');
    if (lastFocus) lastFocus.focus();
  };

  $$('.figure__zoom').forEach((button) => {
    button.addEventListener('click', () => {
      const img = $('img', button);
      const figure = button.closest('figure');
      const caption = $('figcaption', figure);
      if (img) openModal(img, caption ? caption.textContent.trim() : '');
    });
  });

  $$('[data-modal-close]', modal).forEach((item) => item.addEventListener('click', closeModal));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });

  /* Кнопка «наверх» */
  const toTop = $('#to-top');

  const syncToTop = () => {
    toTop.hidden = window.scrollY < 600;
  };

  window.addEventListener('scroll', syncToTop, { passive: true });
  syncToTop();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();
