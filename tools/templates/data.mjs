// Template B: Data Engineering projects.
// Story told in this order: why it exists -> what goes in/out -> the pipeline (interactive)
// -> one record's journey -> what can go wrong -> internals -> real output -> decisions.
// Each block carries a plain-English voice (.pd-plain) and an engineering voice (.pd-tech);
// the reader can switch between them with the depth control.
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, md, icon, chips, linkButtons, head, chromeTop, chromeBottom, pager, cta, CATEGORIES } from './shared.mjs';

const SITE_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const FONTS = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&display=swap';

function renderDataLegacy(p, siblings) {
  const cat = CATEGORIES.data;
  const S = [];

  // 1. Why it exists
  if (p.problem) S.push({ id: 'why', label: 'Why it exists', html: `
    <h2>Why it exists</h2>
    <div class="pd-voices">
      <div class="pd-voice pd-plain"><h3>The situation</h3>${(p.problem.plain || []).map(t => `<p>${md(t)}</p>`).join('')}</div>
      <div class="pd-voice pd-tech"><h3>The engineering problem</h3>${(p.problem.tech || []).map(t => `<p>${md(t)}</p>`).join('')}</div>
    </div>` });

  // 2. In -> system -> out
  if (p.io) S.push({ id: 'inout', label: 'Inputs and outputs', html: `
    <h2>What goes in, what comes out</h2>
    <div class="pd-io">
      <div class="pd-io__col"><h3>Comes in</h3><ul>${p.io.inputs.map(i => `<li>${md(i)}</li>`).join('')}</ul></div>
      <div class="pd-io__mid" aria-hidden="true"><span>${esc(p.io.system || 'The system')}</span></div>
      <div class="pd-io__col"><h3>Goes out</h3><ul>${p.io.outputs.map(i => `<li>${md(i)}</li>`).join('')}</ul></div>
    </div>` });

  // 3. Pipeline (the interactive centrepiece)
  if (p.pipeline?.length) {
    const st = p.pipeline;
    S.push({ id: 'pipeline', label: 'The pipeline', html: `
    <h2>The pipeline</h2>
    <p class="pd-intro">${md(p.pipelineIntro || 'Select a stage to see what it does and how it is built.')}</p>
    <div class="pd-pipe" data-pipe>
      <div class="pd-pipe__rail" role="tablist" aria-label="Pipeline stages">
        <div class="pd-pipe__line" aria-hidden="true"><i></i><i></i><i></i></div>
        ${st.map((s, i) => `<button class="pd-node" role="tab" id="stage-tab-${i}" aria-controls="stage-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" type="button">
          <span class="pd-node__dot" aria-hidden="true"></span>
          <span class="pd-node__name">${esc(s.name)}</span>
          <span class="pd-node__kind">${esc(s.kind || '')}</span>
        </button>`).join('')}
      </div>
      <div class="pd-stages">
        ${st.map((s, i) => `<section class="pd-stage" role="tabpanel" id="stage-${i}" aria-labelledby="stage-tab-${i}" ${i ? 'hidden' : ''}>
          <header class="pd-stage__head">
            <h3>${esc(s.name)}</h3>
            ${s.file ? `<code class="pd-file">${esc(s.file)}</code>` : ''}
          </header>
          <p class="pd-stage__plain pd-plain">${md(s.plain)}</p>
          ${s.tech?.length ? `<ul class="pd-stage__tech pd-tech">${s.tech.map(t => `<li>${md(t)}</li>`).join('')}</ul>` : ''}
          ${s.emits ? `<p class="pd-emits"><span>Hands on</span> ${md(s.emits)}</p>` : ''}
        </section>`).join('')}
      </div>
    </div>` });
  }

  // 4. One record's journey
  if (p.journey?.length) S.push({ id: 'journey', label: 'One record’s journey', html: `
    <h2>${esc(p.journeyTitle || 'Follow one record through')}</h2>
    ${p.journeyIntro ? `<p class="pd-intro">${md(p.journeyIntro)}</p>` : ''}
    <ol class="pd-journey">
      ${p.journey.map(j => `<li class="pd-step ${j.outcome ? 'pd-step--end' : ''}">
        <div class="pd-step__main">
          <p class="pd-step__text">${md(j.text)}</p>
          ${j.tech ? `<p class="pd-step__tech pd-tech">${md(j.tech)}</p>` : ''}
        </div>
        ${j.branches?.length ? `<ul class="pd-branches">${j.branches.map(b => `<li><span class="pd-if">${md(b.when)}</span><span class="pd-then ${b.kind ? 'pd-then--' + b.kind : ''}">${md(b.then)}</span></li>`).join('')}</ul>` : ''}
      </li>`).join('')}
    </ol>` });

  // 5. Safeguards
  if (p.safeguards?.length) S.push({ id: 'safeguards', label: 'What can go wrong', html: `
    <h2>What can go wrong, and what happens</h2>
    <div class="pd-guards">
      ${p.safeguards.map(g => `<article class="pd-guard">
        <h3>${esc(g.name)}</h3>
        <p class="pd-guard__risk pd-plain">${md(g.risk)}</p>
        <p class="pd-guard__fix pd-tech">${md(g.fix)}</p>
      </article>`).join('')}
    </div>` });

  // 6. Internals
  if (p.components?.length) S.push({ id: 'internals', label: 'Under the hood', html: `
    <h2>Under the hood</h2>
    ${p.internalsIntro ? `<p class="pd-intro pd-tech">${md(p.internalsIntro)}</p>` : ''}
    <div class="pd-tree" role="table" aria-label="Project structure">
      ${p.components.map(c => `<div class="pd-tree__row" role="row"><code role="cell">${esc(c.path)}</code><span role="cell">${md(c.role)}</span></div>`).join('')}
    </div>` });

  // 7. Real output
  if (p.samples?.length) S.push({ id: 'output', label: 'Real output', html: `
    <h2>What the system writes down</h2>
    ${p.samplesIntro ? `<p class="pd-intro">${md(p.samplesIntro)}</p>` : ''}
    <div class="pd-samples" data-samples>
      <div class="pd-samples__tabs" role="tablist" aria-label="Output samples">
        ${p.samples.map((s, i) => `<button class="pd-stab" role="tab" id="sample-tab-${i}" aria-controls="sample-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" type="button">${esc(s.label)}</button>`).join('')}
      </div>
      ${p.samples.map((s, i) => `<div class="pd-sample" role="tabpanel" id="sample-${i}" aria-labelledby="sample-tab-${i}" ${i ? 'hidden' : ''}>
        <div class="pd-sample__bar"><span>${esc(s.file)}</span><button class="pd-copy" type="button" data-copy aria-label="Copy ${esc(s.label)}">${icon('copy')}<span>Copy</span></button></div>
        <pre><code>${esc(s.code)}</code></pre>
        ${s.caption ? `<p class="pd-sample__cap">${md(s.caption)}</p>` : ''}
      </div>`).join('')}
    </div>` });

  // 8. Decisions
  if (p.decisions?.length) S.push({ id: 'decisions', label: 'Design decisions', html: `
    <h2>Design decisions</h2>
    <dl class="pd-decisions">
      ${p.decisions.map(d => `<div><dt>${md(d.decision)}</dt><dd>${md(d.why)}</dd></div>`).join('')}
    </dl>` });

  const toc = S.map(s => `<li><a href="#${s.id}">${esc(s.label)}</a></li>`).join('');

  return head({ title: p.title, description: p.description, slug: p.slug, cssFiles: ['/CSS/project-app.css', '/CSS/project-data.css'], fonts: FONTS })
    + chromeTop('pd', 'data-template="data" data-depth="both"') + `
<main id="main">
<article>
  <header class="pd-hero">
    <div class="container">
      <nav class="pj-crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span>
        <a href="/?cat=${cat.param}#projects">${esc(cat.label)}</a><span aria-hidden="true">/</span>
        <span aria-current="page">${esc(p.title)}</span>
      </nav>
      <div class="pd-hero__grid">
        <div>
          <p class="pd-status"><span class="pd-pulse" aria-hidden="true"></span>${esc(p.status || 'Sport Betting')}</p>
          <h1 class="pd-title">${esc(p.title)}</h1>
          <p class="pd-lede">${md(p.tagline)}</p>
          ${chips(p.stack, '')}
          <div class="pa-actions">${linkButtons(p.links, p.slug)}${!Object.keys(p.links || {}).length ? '' : ''}<a class="btn btn--ghost" href="#pipeline">See how it works ${icon('down')}</a></div>
        </div>
        <dl class="pd-sheet" aria-label="Run sheet">
          <div class="pd-sheet__head">Run sheet</div>
          ${(p.facts || []).map(f => `<div><dt>${esc(f.k)}</dt><dd>${md(f.v)}</dd></div>`).join('')}
        </dl>
      </div>
      ${p.metrics?.length ? `<ul class="pd-metrics">${p.metrics.map(m => `<li><span class="pd-metrics__v">${esc(m.value)}</span><span class="pd-metrics__l">${esc(m.label)}</span></li>`).join('')}</ul>` : ''}
    </div>
  </header>

  <div class="pd-bar" id="pd-bar">
    <div class="container pd-bar__inner">
      <ul class="pd-toc" aria-label="On this page">${toc}</ul>
      <div class="pd-depth" role="group" aria-label="Level of detail">
        <span class="pd-depth__label">Show</span>
        <button type="button" data-depth="plain" aria-pressed="false">Plain English</button>
        <button type="button" data-depth="both" aria-pressed="true">Both</button>
        <button type="button" data-depth="tech" aria-pressed="false">Engineering</button>
      </div>
    </div>
  </div>

  <div class="container pd-body">
    ${S.map(s => `<section class="pd-sec" id="${s.id}" aria-label="${esc(s.label)}">${s.html}</section>`).join('\n')}
    ${p.notes ? `<p class="pd-note">${md(p.notes)}</p>` : ''}
  </div>

  <div class="container">${pager(p, siblings)}</div>
</article>
${cta('Need a system that runs without supervision?', 'I build real-time pipelines and automation that keep working when the network, the website or the data does not behave.')}
</main>
` + chromeBottom();
}


// ---------------------------------------------------------------------------
// Data Engineering, client-facing layout ("v2").
// Used when the project JSON has a `results` list. Same look as the app pages
// (hero, left "On this page" rail, tokens), with the order built to convert:
//   hero -> results band -> what it does -> problem and solution -> benefits
//   -> what can go wrong -> design decisions -> tech stack -> CTA -> previous / next
// ---------------------------------------------------------------------------
const FONTS_V2 = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&display=swap';

const shotV2 = g => `<figure class="pa-shot"><a class="pa-shot__frame" href="${esc(g.src)}" target="_blank" rel="noopener" aria-label="Open full size: ${esc(g.alt || g.caption || 'image')}"><img src="${esc(g.src)}" alt="${esc(g.alt || '')}" loading="lazy" decoding="async" onerror="this.closest('figure').classList.add('is-missing');this.remove()"></a>${g.caption ? `<figcaption>${md(g.caption)}</figcaption>` : ''}</figure>`;

function renderDataV2(p, siblings) {
  const cat = CATEGORIES.data;
  const S = [];

  // Overview: tells a first-time visitor what kind of project this is, which platforms it
  // works with and what it does, before anything else.
  // JSON shape:  intro: { type: "...", platforms: [{ name, role }], text: "..." | ["...", "..."] }
  if (p.intro) {
    const paras = [].concat(p.intro.text || []);
    S.push({ id: 'overview', label: 'Overview', html: `
    <h2>Overview</h2>
    <div class="dx-intro">
      <dl class="dx-intro__meta">
        ${p.intro.type ? `<div class="dx-intro__row"><dt>Project type</dt><dd>${md(p.intro.type)}</dd></div>` : ''}
        ${p.intro.platforms?.length ? `<div class="dx-intro__row"><dt>Platforms used</dt><dd><ul class="dx-intro__platforms">${p.intro.platforms.map(pl => `<li><strong>${esc(pl.name)}</strong>${pl.role ? `<span>${md(pl.role)}</span>` : ''}</li>`).join('')}</ul></dd></div>` : ''}
      </dl>
      <div class="dx-intro__text">${paras.map(t => `<p>${md(t)}</p>`).join('')}</div>
    </div>` });
  }

  // What it does: one plain sentence, then the flow in four steps
  if (p.summary || p.flow?.length) S.push({ id: 'what', label: 'What it does', html: `
    <h2>What it does</h2>
    ${p.summary ? `<p class="dx-lead">${md(p.summary)}</p>` : ''}
    ${p.flow?.length ? `<ol class="dx-flow">${p.flow.map((f, i) => `<li class="dx-flow__step">
      <span class="dx-flow__n" aria-hidden="true">${i + 1}</span>
      <h3>${esc(f.name)}</h3>
      <p>${md(f.text)}</p>
    </li>`).join('')}</ol>` : ''}` });

  // Proof: pictures of the project (opens in the same pop-up viewer as the other pages)
  // Only images that exist in the repo are shown. Add the files, rebuild, and the section appears.
  const shots = (p.gallery || []).filter(g => {
    if (/^https?:\/\//.test(g.src)) return true;
    const found = existsSync(join(SITE_ROOT, g.src.replace(/^\//, '')));
    if (!found) console.warn(`  ! ${p.slug}: image not found, skipped: ${g.src}`);
    return found;
  });
  if (shots.length) S.push({ id: 'pictures', label: 'Pictures', html: `
    <h2>The project in pictures</h2>
    ${p.galleryIntro ? `<p class="pa-intro">${md(p.galleryIntro)}</p>` : ''}
    <div class="pa-gallery pa-gallery--ui">${shots.map(shotV2).join('')}</div>` });

  // The problem and the solution
  if (p.problem && p.solution) S.push({ id: 'solution', label: 'Problem and solution', html: `
    <h2>The problem, and the solution</h2>
    <div class="dx-ps">
      <div class="dx-ps__card">
        <p class="dx-ps__tag">The problem</p>
        <p>${md(p.problem)}</p>
      </div>
      <span class="dx-ps__arrow" aria-hidden="true">${icon('arrow')}</span>
      <div class="dx-ps__card dx-ps__card--win">
        <p class="dx-ps__tag">The solution</p>
        <p>${md(p.solution)}</p>
      </div>
    </div>` });

  // Benefits
  if (p.benefits?.length) S.push({ id: 'benefits', label: 'Benefits', html: `
    <h2>What you get</h2>
    <ul class="dx-benefits">${p.benefits.map(b => `<li class="dx-benefit">
      <span class="dx-benefit__ico" aria-hidden="true">${icon('check')}</span>
      <h3>${esc(b.title)}</h3>
      <p>${md(b.body)}</p>
    </li>`).join('')}</ul>` });

  // What can go wrong and how it is handled
  if (p.risks?.length) S.push({ id: 'risks', label: 'What can go wrong', html: `
    <h2>What can go wrong, and how it is handled</h2>
    <div class="dx-risks" role="table" aria-label="Risks and how they are handled">
      <div class="dx-risks__head" role="row"><span role="columnheader">If this happens</span><span role="columnheader">This is what happens</span></div>
      ${p.risks.map(r => `<div class="dx-risk" role="row">
        <p class="dx-risk__if" role="cell">${md(r.risk)}</p>
        <p class="dx-risk__then" role="cell"><span aria-hidden="true">${icon('check')}</span>${md(r.handled)}</p>
      </div>`).join('')}
    </div>` });

  // Design decisions
  if (p.decisions?.length) S.push({ id: 'decisions', label: 'Design decisions', html: `
    <h2>Design decisions</h2>
    <ol class="dx-decisions">${p.decisions.map((d, i) => `<li class="dx-decision">
      <span class="dx-decision__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <h3>${md(d.decision)}</h3>
      <p>${md(d.why)}</p>
    </li>`).join('')}</ol>` });

  // Tech stack
  if (p.techStack?.length) S.push({ id: 'stack', label: 'Tech stack', html: `
    <h2>Tech stack</h2>
    <ul class="dx-stack">${p.techStack.map(t => `<li class="dx-stack__item">
      <strong>${esc(t.name)}</strong>
      <span>${md(t.role)}</span>
    </li>`).join('')}</ul>` });

  const toc = S.map(s => `<li><a href="#${s.id}">${esc(s.label)}</a></li>`).join('');
  const facts = (p.facts || []).map(f => [f.k, f.v]);
  const enquiry = `mailto:lekanoyesunle@gmail.com?subject=${encodeURIComponent('Project enquiry: ' + p.title)}`;

  return head({ title: p.title, description: p.description, slug: p.slug, cssFiles: ['/CSS/project-app.css'], fonts: FONTS_V2 })
    + chromeTop('pa', 'data-template="data-v2"') + `
<main id="main">
<article>
  <header class="pa-hero dx-hero">
    <div class="container">
      <nav class="pj-crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span>
        <a href="/?cat=${cat.param}#projects">${esc(cat.label)}</a><span aria-hidden="true">/</span>
        <span aria-current="page">${esc(p.title)}</span>
      </nav>
      <div class="pa-hero__grid">
        <div class="pa-hero__copy">
          ${p.status ? `<p class="dx-status"><span class="dx-status__dot" aria-hidden="true"></span>${esc(p.status)}</p>` : ''}
          <h1 class="pa-title">${esc(p.title)}</h1>
          <p class="pa-lede">${md(p.tagline)}</p>
          <div class="pa-actions">
            <a class="btn btn--primary" href="${esc(enquiry)}" data-track="project_enquiry" data-track-label="${esc(p.slug)}">Discuss a similar build ${icon('arrow')}</a>
            <a class="btn btn--ghost" href="#what">See how it works ${icon('down')}</a>
          </div>
        </div>
        <dl class="pa-facts" aria-label="At a glance">
          ${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${md(v)}</dd></div>`).join('')}
        </dl>
      </div>
      ${p.results?.length ? `<ul class="dx-results" aria-label="Results">${p.results.map(r => `<li>
        <span class="dx-results__v">${esc(r.value)}</span>
        <span class="dx-results__l">${md(r.label)}</span>
      </li>`).join('')}</ul>` : ''}
    </div>
  </header>

  <div class="container pa-layout">
    <aside class="pa-rail" aria-label="On this page">
      <p class="pa-rail__title">On this page</p>
      <ul class="pa-toc">${toc}</ul>
      <a class="pa-rail__back" href="/?cat=${cat.param}#projects">${icon('back')} All ${esc(cat.label.toLowerCase())}</a>
    </aside>
    <div class="pa-body">
      ${S.map(s => `<section class="pa-sec" id="${s.id}" aria-label="${esc(s.label)}">${s.html}</section>`).join('\n')}
    </div>
  </div>

  <div class="container">${pager(p, siblings)}</div>
</article>
${cta(p.ctaHeading || 'Want a system like this?', p.ctaText || 'I build automation and data pipelines that act quickly, stay inside your rules and recover when things break.')}
</main>
` + chromeBottom();
}

export function renderData(p, siblings) {
  return p.results ? renderDataV2(p, siblings) : renderDataLegacy(p, siblings);
}
