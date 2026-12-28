const header = document.querySelector('.site-header');
const menu = document.querySelector('.menu');
const links = document.querySelectorAll('nav a');
const sections = Array.from(links, link => document.querySelector(link.hash));

function setMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}

menu.addEventListener('click', () => setMenu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (header.classList.contains('open') && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

function updateNavigation() {
  const marker = header.offsetHeight + 4;
  header.classList.toggle('light', window.scrollY > 30);
  const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
  links.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.project, .detail-grid > div, h2').forEach(item => {
    item.classList.add('reveal');
    observer.observe(item);
  });
}


const badgeStage = document.querySelector('.badge-stage');
if ('IntersectionObserver' in window) {
  badgeStage.classList.add('waiting');
  const badgeObserver = new IntersectionObserver(([entry]) => {
    // Replay only after the visitor returns to the hero.
    if (entry.intersectionRatio >= 0.35) {
      badgeStage.classList.replace('waiting', 'dropped');
    } else if (entry.intersectionRatio < 0.01 && entry.boundingClientRect.top > 0) {
      badgeStage.classList.replace('dropped', 'waiting');
    }
  }, { threshold: [0.01, 0.35] });
  badgeObserver.observe(badgeStage);
}
