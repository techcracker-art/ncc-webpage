const honourData = [
["CUO","MARTIN CHRISTO KINGSLY","ALL INDIA TREK EXPEDITION","2019-2020"],
["CWO","GURUMADHAVAN S","ALL INDIA TREK EXPEDITION","2019-2020"],
["CWO","SANJAY S P","ALL INDIA TREK EXPEDITION","2019-2020"],
["F/C","AJITH R","ALL INDIA TREK EXPEDITION","2019-2020"],
["F/C","RAJAPANDI R","ALL INDIA TREK EXPEDITION","2019-2020"],
["CWO","SANJAY S P","BLC","2019-2020"],
["CWO","ARUL PRASHANTH A","BLC","2020-2021"],
["CWO","DHARINIESH","ALL INDIA TREK EXPEDITION","2020-2021"],
["CWO","SAKTHI P","EBSB, BLC","2020-2021"],
["CWO","SASI KUMAR N","EBSB","2020-2021"],
["CWO","YAGNESh PRASATH N","EBSB","2020-2021"],
["F/C","SOWPARNIKA D S","ALC, BLC","2021-2022"],
["F/C","LOGESHWARAN R","EBSB","2021-2022"],
["F/C","RAMAR P","BLC","2021-2022"],
["F/C","PRIYANKA KUMARI OJHA","BLC","2021-2022"],
["CUO","HEMALATHA N","AIVSC, BLC, AFA","2022-2023"],
["C/CPL","RANJANI P","BLC","2022-2023"],
["C/CPL","YOGALAKSHMI P","BLC","2022-2023"],
["C/SGT","ASHIF AHAMED M","IGC - VSC","2022-2023"],
["C/SGT","CHRISTOPHER S","BLC","2022-2023"],
["F/C","SASIBALAJI S","BLC","2022-2023"],
["F/C","DIVYA K","IGC - VSC","2023-2024"],
["F/C","EBENEZER PAUL WINNER P","AIR FORCE ATTACHMENT","2024-2025"],
["F/C","KEERTHIKA U","ALL INDIA GIRLS TREK","2024-2025"],
["F/C","MOORTHY P","KERALA BOYS TREK II","2024-2025"],
["F/C","DHARANEESH K S","ALC, BLC","2024-2025"]
];

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

// Compact, keyboard-friendly mobile navigation.
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.focus();
    }
  });
}

// Searchable, source-transcribed Roll of Honour.
const honourBody = document.getElementById('honour-body');
const honourSearch = document.getElementById('honour-search');
const yearFilter = document.getElementById('year-filter');
const honourCount = document.getElementById('result-count');
function renderHonour() {
  if (!honourBody) return;
  const term = (honourSearch?.value || '').trim().toLowerCase();
  const year = yearFilter?.value || 'all';
  const matches = honourData.map((row, index) => ({row, index})).filter(({row}) =>
    (!term || row.join(' ').toLowerCase().includes(term)) && (year === 'all' || row[3] === year)
  );
  honourBody.innerHTML = matches.length ? matches.map(({row,index}) =>
    `<tr><td>${index + 1}</td><td>${escapeHTML(row[1])}<span class="cadet-rank">${escapeHTML(row[0])}</span></td><td>${escapeHTML(row[2])}</td><td>${escapeHTML(row[3])}</td></tr>`
  ).join('') : '<tr><td colspan="4" class="empty-result">No matching entries. Try another name, achievement or year.</td></tr>';
  if (honourCount) honourCount.textContent = `${matches.length} ${matches.length === 1 ? 'entry' : 'entries'}`;
}
honourSearch?.addEventListener('input', renderHonour);
yearFilter?.addEventListener('change', renderHonour);
renderHonour();
const yearNode = document.getElementById('year');
if (yearNode) yearNode.textContent = new Date().getFullYear();

// Categorised photo gallery. Categories are presentation filters, not claims about event dates.
const galleryTiles = [...document.querySelectorAll('.gallery-tile')];
const categoryByIndex = ['service','recognition','events','service','events','recognition','recognition','training','training','training','training','events','events','events','events','training'];
galleryTiles.forEach((tile, index) => { tile.dataset.category = categoryByIndex[index] || 'events'; });
const galleryFilters = [...document.querySelectorAll('.gallery-filter')];
const galleryResult = document.getElementById('gallery-result');
function filterGallery(filter) {
  let visible = 0;
  galleryTiles.forEach(tile => {
    const show = filter === 'all' || tile.dataset.category === filter;
    tile.hidden = !show;
    if (show) visible++;
  });
  galleryFilters.forEach(button => {
    const active = button.dataset.filter === filter;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  if (galleryResult) galleryResult.textContent = `Showing ${visible} ${visible === 1 ? 'photograph' : 'photographs'}`;
}
galleryFilters.forEach(button => button.addEventListener('click', () => filterGallery(button.dataset.filter)));

// Accessible gallery viewer with previous/next controls and keyboard support.
const lightbox = document.getElementById('lightbox');
const lightboxImage = lightbox?.querySelector('img');
const lightboxCaption = lightbox?.querySelector('figcaption');
const lightboxCounter = lightbox?.querySelector('.lightbox-counter');
let currentPhoto = 0;
let previousFocus = null;
const visibleTiles = () => galleryTiles.filter(tile => !tile.hidden);
function showPhoto(index) {
  const items = visibleTiles();
  if (!items.length || !lightbox || !lightboxImage) return;
  currentPhoto = (index + items.length) % items.length;
  const tile = items[currentPhoto];
  lightboxImage.src = tile.dataset.image;
  lightboxImage.alt = tile.querySelector('img')?.alt || 'SNMV NCC Air Wing photograph';
  if (lightboxCaption) lightboxCaption.textContent = tile.dataset.caption || '';
  if (lightboxCounter) lightboxCounter.textContent = `${currentPhoto + 1} / ${items.length}`;
}
function openLightbox(tile) {
  if (!lightbox) return;
  previousFocus = tile;
  const items = visibleTiles();
  showPhoto(items.indexOf(tile));
  lightbox.hidden = false;
  lightbox.querySelector('.lightbox-close')?.focus();
  document.body.classList.add('lightbox-open');
}
function closeLightbox() {
  if (!lightbox || lightbox.hidden) return;
  lightbox.hidden = true;
  document.body.classList.remove('lightbox-open');
  previousFocus?.focus();
}
galleryTiles.forEach(tile => tile.addEventListener('click', () => openLightbox(tile)));
lightbox?.querySelector('.lightbox-close')?.addEventListener('click', closeLightbox);
lightbox?.querySelector('.lightbox-prev')?.addEventListener('click', () => showPhoto(currentPhoto - 1));
lightbox?.querySelector('.lightbox-next')?.addEventListener('click', () => showPhoto(currentPhoto + 1));
lightbox?.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', event => {
  if (!lightbox || lightbox.hidden) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
  if (event.key === 'ArrowRight') showPhoto(currentPhoto + 1);
  if (event.key === 'Tab') {
    const controls = [...lightbox.querySelectorAll('button:not([disabled])')];
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});

// Reading progress, active navigation, sticky header and return-to-top affordance.
(() => {
  const header = document.querySelector('.header');
  const progress = document.getElementById('reading-progress-bar');
  const backTop = document.querySelector('.back-to-top');
  let ticking = false;
  const updateScrollUI = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const percent = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    if (progress) progress.style.width = `${percent}%`;
    header?.classList.toggle('is-scrolled', window.scrollY > 12);
    backTop?.classList.toggle('is-visible', window.scrollY > 520);
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { window.requestAnimationFrame(updateScrollUI); ticking = true; } }, {passive:true});
  window.addEventListener('resize', updateScrollUI);
  updateScrollUI();
  backTop?.addEventListener('click', () => window.scrollTo({top:0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}));

  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
      });
    }), {rootMargin:'-28% 0px -62% 0px',threshold:0});
    sections.forEach(section => observer.observe(section));
  }

  const revealTargets = document.querySelectorAll('.section-head, .story-art, .section-copy, .unit-card, .record-card, .timeline article, .gallery-tile, .contact-layout');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js-reveal-ready');
    revealTargets.forEach((element,index) => { element.classList.add('reveal-up'); element.style.transitionDelay = `${(index % 3) * 65}ms`; });
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
    }), {threshold:.12,rootMargin:'0px 0px -35px 0px'});
    revealTargets.forEach(element => revealObserver.observe(element));
  }
})();
