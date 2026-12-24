// Shared helpers + page chrome (head, nav, footer) for both project templates.

export const SITE = 'https://lekanoyesunle.com';

export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Escape, then allow **bold**, `code` and [text](https://url) inline. */
export const md = (s = '') =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

export const icon = (id, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

export const chips = (list = [], cls = 'chips--accent') =>
  list.length ? `<ul class="chips ${cls}">${list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';

export const CATEGORIES = {
  app:     { label: 'Full-Stack Applications', param: 'fullstack' },
  backend: { label: 'Backend Services',        param: 'backend' },
  data:    { label: 'Data Pipelines & Automation', param: 'data' },
};

/** Primary link buttons (live site, GitHub, API docs ...). */
export function linkButtons(links = {}, slug = '') {
  const defs = [
    ['live',   'Visit live site', 'ext',    'btn--primary'],
    ['docs',   'Open API docs',   'ext',    'btn--primary'],
    ['github', 'View source',     'github', 'btn--ghost'],
  ];
  return defs
    .filter(([k]) => links[k])
    .map(([k, label, ic, cls]) =>
      `<a class="btn ${cls}" href="${esc(links[k])}" target="_blank" rel="noopener" data-track="project_link" data-track-label="${esc(slug)}:${k}">${label} ${icon(ic)}</a>`)
    .join('\n');
}

const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-back" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-ext" viewBox="0 0 24 24"><path d="M7 17L17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-down" viewBox="0 0 24 24"><path d="M12 4v14M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-copy" viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 15V6a2 2 0 012-2h9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
<symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
<symbol id="i-github" viewBox="0 0 24 24"><path fill="currentColor" d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 015.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z"/></symbol>
<symbol id="i-linkedin" viewBox="0 0 24 24"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path fill="currentColor" d="M18.9 2H22l-7.2 8.2L23 22h-6.6l-5.2-6.8L5.3 22H2.2l7.7-8.8L2 2h6.8l4.7 6.2L18.9 2zm-1.2 18h1.7L7.4 3.9H5.6L17.7 20z"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
</defs></svg>`;

export function head({ title, description, slug, cssFiles = [], fonts, ogImage }) {
  const url = `${SITE}/project/${slug}`;
  const image = ogImage ? (ogImage.startsWith('http') ? ogImage : SITE + ogImage) : `${SITE}/avatar.jpeg`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <meta name="color-scheme" content="light dark"/>
  <script>
    (function () {
      var d = document.documentElement; d.classList.add('js');
      var t = null; try { t = localStorage.getItem('theme'); } catch (e) {}
      if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      d.setAttribute('data-theme', t);
    })();
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${fonts}" rel="stylesheet">
  <link rel="stylesheet" href="/CSS/styles.css?v=xmas">
${cssFiles.map(f => `  <link rel="stylesheet" href="${f}">`).join('\n')}
  <link rel="icon" type="image/png" sizes="32x32" href="/avatar.jpeg">
  <title>${esc(title)} | Olamilekan Oyesunle</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="Olamilekan Oyesunle">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Olamilekan Oyesunle Portfolio">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${esc(image)}">
  <meta property="og:url" content="${url}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(image)}">
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-55TB5JM8K6"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-55TB5JM8K6');</script>
  <script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'CreativeWork', name: title, description, url,
    image, author: { '@type': 'Person', name: 'Olamilekan Oyesunle', url: SITE },
  })}</script>
</head>`;
}

export function chromeTop(bodyClass, extraBodyAttrs = '') {
  return `<body class="${bodyClass}" ${extraBodyAttrs}>
${SPRITE}
<a class="skip-link" href="#main">Skip to content</a>
<div class="pj-progress" id="pj-progress" aria-hidden="true"></div>

<header class="nav" id="nav">
  <div class="container nav__inner">
    <a href="/" class="nav__logo" aria-label="Lekan.dev, home">Lekan<span>.dev</span></a>
    <nav class="nav__menu" id="nav-menu" aria-label="Primary">
      <ul class="nav__links">
        <li><a href="/#skills">Skills</a></li>
        <li><a href="/#experience">Experience</a></li>
        <li><a href="/#projects" class="active" aria-current="page">Projects</a></li>
        <li><a href="/#social">Social</a></li>
        <li><a href="/#services">Services</a></li>
        <li><a href="/#testimonials">Testimonials</a></li>
        <li><a href="/#contact">Contact</a></li>
      </ul>
      <a class="btn btn--ghost nav__resume" href="/resume/LekanOyeCVJune26.pdf" download data-track="resume_download" data-track-label="Navbar Resume">Resume ${icon('down')}</a>
    </nav>
    <div class="nav__tools">
      <button class="icon-btn" id="theme-toggle" type="button" aria-label="Switch colour theme">
        <svg class="ico ico--sun" aria-hidden="true"><use href="#i-sun"/></svg>
        <svg class="ico ico--moon" aria-hidden="true"><use href="#i-moon"/></svg>
      </button>
      <button class="icon-btn nav__toggle" id="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-menu">
        <span class="burger" aria-hidden="true"><i></i><i></i></span>
      </button>
    </div>
  </div>
</header>
`;
}

export function chromeBottom() {
  return `
<footer class="footer">
  <div class="container footer__inner">
    <div class="footer__brand">
      <a href="/" class="nav__logo">Lekan<span>.dev</span></a>
      <p>Scalable Architectures · Clean APIs · Reliable Systems</p>
    </div>
    <nav class="footer__nav" aria-label="Footer">
      <a href="/#skills">Skills</a><a href="/#experience">Experience</a><a href="/#projects">Projects</a><a href="/#services">Services</a><a href="/#contact">Contact</a>
    </nav>
    <div class="footer__social">
      <a href="https://github.com/Dyuuz" target="_blank" rel="noopener" aria-label="GitHub">${icon('github')}</a>
      <a href="https://www.linkedin.com/in/dyuuz" target="_blank" rel="noopener" aria-label="LinkedIn">${icon('linkedin')}</a>
      <a href="https://x.com/PearlAviz" target="_blank" rel="noopener" aria-label="X">${icon('x')}</a>
      <a href="mailto:lekanoyesunle@gmail.com" aria-label="Email">${icon('mail')}</a>
    </div>
  </div>
  <div class="container footer__legal">© 2026 Oyesunle Olamilekan</div>
</footer>
<script src="/JS/project.js"></script>
</body>
</html>
`;
}

/** Previous / next cards, computed from the project list in the same category. */
export function pager(project, siblings) {
  const i = siblings.findIndex(p => p.slug === project.slug);
  if (siblings.length < 2) return '';
  const prev = siblings[(i - 1 + siblings.length) % siblings.length];
  const next = siblings[(i + 1) % siblings.length];
  const card = (p, dir) => `
    <a class="pj-pager__card pj-pager__card--${dir}" href="/project/${esc(p.slug)}">
      <span class="pj-pager__dir">${dir === 'prev' ? icon('back') + ' Previous project' : 'Next project ' + icon('arrow')}</span>
      <span class="pj-pager__title">${esc(p.title)}</span>
      <span class="pj-pager__sub">${esc(p.tagline)}</span>
    </a>`;
  // With only two projects, previous and next are the same one: show a single card.
  if (siblings.length === 2) return `<nav class="pj-pager pj-pager--one" aria-label="More projects">${card(next, 'next')}</nav>`;
  return `<nav class="pj-pager" aria-label="More projects">${card(prev, 'prev')}${card(next, 'next')}</nav>`;
}

export function cta(heading, text) {
  return `<section class="pj-cta" aria-labelledby="cta-title">
  <div class="container pj-cta__inner">
    <div>
      <h2 id="cta-title">${esc(heading)}</h2>
      <p>${esc(text)}</p>
    </div>
    <div class="pj-cta__actions">
      <a class="btn btn--primary" href="mailto:lekanoyesunle@gmail.com?subject=Project%20enquiry">Start a project ${icon('mail')}</a>
      <a class="btn btn--ghost" href="/#projects">All projects</a>
    </div>
  </div>
</section>`;
}
