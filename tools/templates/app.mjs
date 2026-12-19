// Template A: Full-Stack Applications + Backend Services.
// Every section is optional: it renders only when the project's JSON has the data for it.
//
// Section order (this is also the "On this page" order):
//   Overview -> What it does -> [Engineering focus] -> User Interface -> How it is built -> Results -> Client feedback
import { esc, md, icon, chips, linkButtons, head, chromeTop, chromeBottom, pager, cta, CATEGORIES } from './shared.mjs';

const FONTS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&display=swap';

// Covers sit above the fold, so they load right away; everything else waits until it is scrolled near.
const img = (i, cls = '', eager = false) =>
  `<img class="${cls}" src="${esc(i.src)}" alt="${esc(i.alt || '')}" ${eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.closest('figure').classList.add('is-missing');this.remove()">`;

/** One picture + caption. Clicking opens the full-size image in a new tab. */
const shot = g => `<figure class="pa-shot"><a class="pa-shot__frame" href="${esc(g.src)}" target="_blank" rel="noopener" aria-label="Open full size: ${esc(g.alt || g.caption || 'image')}">${img(g)}</a>${g.caption ? `<figcaption>${md(g.caption)}</figcaption>` : ''}</figure>`;

/** A titled list of cards (used for "What it does" and "Engineering focus"). */
const featureList = list => `<ul class="pa-features">
        ${list.map(f => `<li class="pa-feature">
          <h3>${esc(f.title)}</h3>
          <p>${md(f.body)}</p>
          ${f.plain ? `<p class="pa-feature__plain"><strong>In short:</strong> ${md(f.plain)}</p>` : ''}
        </li>`).join('')}
      </ul>`;

export function renderApp(p, siblings) {
  const cat = CATEGORIES[p.category];
  const sections = [];

  // ---- Overview: the project's own overview text, then use cases, status and positioning
  if (p.overview) {
    const o = p.overview;
    sections.push({
      id: 'overview', label: 'Overview',
      html: `<h2>Project overview</h2>
      ${o.paragraphs?.length ? `<div class="pa-prose">${o.paragraphs.map(t => `<p>${md(t)}</p>`).join('')}</div>` : ''}
      ${o.useCases?.length || o.status ? `<div class="pa-ov">
        ${o.useCases?.length ? `<div class="pa-ov__box">
          <h3>Use cases</h3>
          <ul class="pa-usecases">${o.useCases.map(u => `<li>${md(u)}</li>`).join('')}</ul>
        </div>` : ''}
        ${o.status ? `<div class="pa-ov__box pa-ov__box--status">
          <h3>Current status</h3>
          <p>${md(o.status)}</p>
        </div>` : ''}
      </div>` : ''}
      ${o.positioning ? `<p class="pa-positioning">${md(o.positioning)}</p>` : ''}`,
    });
  }

  // ---- What it does
  if (p.features?.length) {
    sections.push({
      id: 'features', label: 'What it does',
      html: `<h2>${esc(p.featuresTitle || 'What it does')}</h2>
      ${p.featuresIntro ? `<p class="pa-intro">${md(p.featuresIntro)}</p>` : ''}
      ${featureList(p.features)}`,
    });
  }

  // ---- Optional second list: engineering qualities the project was built around
  if (p.qualities?.length) {
    sections.push({
      id: 'engineering', label: 'Engineering focus',
      html: `<h2>${esc(p.qualitiesTitle || 'Engineering focus')}</h2>
      ${featureList(p.qualities)}`,
    });
  }

  // ---- User Interface: the project's pictures
  if (p.gallery?.length) {
    sections.push({
      id: 'interface', label: 'User Interface',
      html: `<h2>User Interface</h2>
      ${p.galleryIntro ? `<p class="pa-intro">${md(p.galleryIntro)}</p>` : ''}
      <div class="pa-gallery pa-gallery--ui">
        ${p.gallery.map(shot).join('')}
      </div>`,
    });
  }

  // ---- How it's built
  if (p.architecture) {
    const a = p.architecture;
    sections.push({
      id: 'architecture', label: 'How it is built',
      html: `<h2>How it is built</h2>
      ${a.intro ? `<p class="pa-intro">${md(a.intro)}</p>` : ''}
      ${a.layers?.length ? `<ol class="pa-layers">
        ${a.layers.map(l => `<li class="pa-layer">
          <div class="pa-layer__name">${esc(l.name)}</div>
          <div class="pa-layer__body"><p>${md(l.detail)}</p>${l.tags ? chips(l.tags, '') : ''}</div>
        </li>`).join('')}
      </ol>` : ''}
      ${a.diagrams?.length ? `<div class="pa-gallery pa-gallery--diagrams">
        ${a.diagrams.map(shot).join('')}
      </div>` : ''}`,
    });
  }

  // ---- Results
  if (p.results?.length) {
    sections.push({
      id: 'results', label: 'Results',
      html: `<h2>Results</h2>
      <ul class="pa-results">
        ${p.results.map(r => `<li>${r.value ? `<span class="pa-results__v">${esc(r.value)}</span>` : ''}<span class="pa-results__l">${md(r.label)}</span></li>`).join('')}
      </ul>`,
    });
  }

  // ---- Client words
  if (p.testimonial) {
    const t = p.testimonial;
    sections.push({
      id: 'feedback', label: 'Client feedback',
      html: `<h2>Client feedback</h2>
      <figure class="pa-quote">
        <blockquote>${esc(t.quote)}</blockquote>
        <figcaption><strong>${esc(t.name)}</strong><span>${esc(t.role)}</span></figcaption>
      </figure>`,
    });
  }

  const toc = sections.map(s => `<li><a href="#${s.id}">${esc(s.label)}</a></li>`).join('');
  const facts = [
    ['Type', cat.label.replace(/s$/, '')],
    p.role ? ['My role', p.role] : null,
    p.status ? ['Status', p.status] : null,
    ...(p.facts || []).map(f => [f.k, f.v]),
  ].filter(Boolean);

  return head({ title: p.title, description: p.description, slug: p.slug, cssFiles: ['/CSS/project-app.css'], fonts: FONTS, ogImage: p.cover?.og || p.cover?.src })
    + chromeTop('pa', 'data-template="app"') + `
<main id="main">
<article>
  <header class="pa-hero">
    <div class="container">
      <nav class="pj-crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span>
        <a href="/?cat=${cat.param}#projects">${esc(cat.label)}</a><span aria-hidden="true">/</span>
        <span aria-current="page">${esc(p.title)}</span>
      </nav>
      <div class="pa-hero__grid">
        <div class="pa-hero__copy">
          <h1 class="pa-title">${esc(p.title)}</h1>
          <p class="pa-lede">${md(p.tagline)}</p>
          ${p.plain ? `<p class="pa-plain"><strong>In short:</strong> ${md(p.plain)}</p>` : ''}
          <div class="pa-actions">${linkButtons(p.links, p.slug)}</div>
        </div>
        <dl class="pa-facts">
          ${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
          <div class="pa-facts__stack"><dt>Built with</dt><dd>${chips(p.stack)}</dd></div>
        </dl>
      </div>
      ${p.cover ? `<figure class="pa-cover"><div class="pa-cover__bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc((p.links?.live || p.links?.docs || '').replace(/^https?:\/\//, '').replace(/\/$/, ''))}</span></div><div class="pa-cover__img">${img(p.cover, "", true)}</div></figure>` : ''}
    </div>
  </header>

  <div class="container pa-layout">
    <aside class="pa-rail" aria-label="On this page">
      <p class="pa-rail__title">On this page</p>
      <ul class="pa-toc">${toc}</ul>
      <a class="pa-rail__back" href="/?cat=${cat.param}#projects">${icon('back')} All ${esc(cat.label.toLowerCase())}</a>
    </aside>
    <div class="pa-body">
      ${sections.map(s => `<section class="pa-sec" id="${s.id}" aria-label="${esc(s.label)}">${s.html}</section>`).join('\n')}
    </div>
  </div>

  <div class="container">${pager(p, siblings)}</div>
</article>
${cta('Need something like this built?', 'I take backend systems and full-stack products from first sketch to production. Tell me what you are working on.')}
</main>
` + chromeBottom();
}
