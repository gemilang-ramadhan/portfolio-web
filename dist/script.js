const menu = document.querySelector('#mobile-menu');
const toggle = document.querySelector('#menu-toggle');
const header = document.querySelector('.site-header');
const navLinks = header.querySelectorAll('a[href^="#"]:not(.wordmark)');
const sections = [...document.querySelectorAll('main > section')];

function setMenu(open) {
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}

toggle.addEventListener('click', () => setMenu(menu.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.hidden && !toggle.contains(event.target)) setMenu(false);
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(min-width: 801px)').addEventListener('change', () => setMenu(false));

let active;
function updateHeader() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const section = atEnd ? sections.at(-1) :
    sections.findLast(item => item.getBoundingClientRect().top < innerHeight * .35);
  if (section === active) return;
  active = section;
  for (const link of navLinks) {
    if (link.hash === '#' + section?.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
updateHeader();
document.querySelector('#year').textContent = new Date().getFullYear();

const clock = document.querySelector('#local-time');
const jakartaTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
});

function showLocalTime() {
  const now = new Date();
  const time = clock.querySelector('time');
  time.dateTime = now.toISOString();
  time.textContent = jakartaTime.format(now) + ' WIB';
  clock.hidden = false;
  setTimeout(showLocalTime, 60000 - now.getSeconds() * 1000);
}
showLocalTime();

// Enhance the readable, stacked project notes with keyboard-accessible tabs.
const tabList = document.querySelector('.project-tabs');
const tabs = [...tabList.querySelectorAll('button')];
const projectMedia = document.querySelectorAll('.thesis [data-panel]');

function selectProjectTab(selected) {
  for (const tab of tabs) {
    const active = selected === tab;
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panel.inert = !active;
  }
  for (const media of projectMedia) {
    media.inert = media.dataset.panel !== selected.getAttribute('aria-controls');
  }
}

tabs.forEach((tab, index) => {
  const panel = document.getElementById(tab.getAttribute('aria-controls'));
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', () => selectProjectTab(tab));
  tab.addEventListener('keydown', event => {
    const target = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectProjectTab(tabs[target]);
    tabs[target].focus();
  });
});
selectProjectTab(tabs[0]);
tabList.hidden = false;

// Only animate blocks that start below the fold, once on first entry.
if ('IntersectionObserver' in window) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveals.unobserve(entry.target);
      entry.target.classList.add('revealed');
    }
  });
  const blocks = document.querySelectorAll(
    '.section > h2, .job, .project, .about, .profile-ledger, .credentials, .section-heading, .field-notes, #contact .wrap'
  );
  for (const block of blocks) {
    if (block.getBoundingClientRect().top >= innerHeight) reveals.observe(block);
  }
}

// JejakBatik app screens and training results.
const capstone = document.querySelector('.capstone');
const caption = capstone.querySelector('figcaption');
const captions = [
  caption.textContent,
  'Loss and accuracy during initial training and fine-tuning. Open the chart for a closer look.',
];
const evidence = document.querySelector('.evidence');
evidence.hidden = false;
evidence.querySelectorAll('button').forEach(
  (btn, index) =>
    (btn.onclick = () => {
      evidence
        .querySelectorAll('button')
        .forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
      capstone.querySelectorAll('.phones a').forEach((a, i) => (a.hidden = i !== index));
      caption.textContent = captions[index];
    }),
);
