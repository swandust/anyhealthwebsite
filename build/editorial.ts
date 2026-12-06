import stories from '../content/editorial.json';

const origin = 'https://www.anyhealth.asia';
const articlePath = (route: string) => '/blog/' + route;
const media = (id: string) => '/editorial/' + id;
const escape = (value: string) => value.replace(/[&<>"']/g, ch =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));

export const editorialRoutes = stories.map(story => story.route);

function indexCards() {
  const cards = stories.map(story => `<a class="edition-card" href="${articlePath(story.route)}">
    <img src="${media(story.id)}/cover.webp" alt="" width="480" height="480" loading="lazy">
    <span class="edition-meta">${escape(story.region)} · ${escape(story.topic)}</span>
    <h3>${escape(story.title)}</h3></a>`);
  return `<section class="container-site editions" aria-labelledby="editions-title">
    <h2 id="editions-title">Malaysia &amp; Singapore in six slides</h2>
    <div class="edition-grid">${cards.join('\n')}</div></section>`;
}

function gallery(story: (typeof stories)[number]) {
  const base = media(story.id);
  const url = origin + articlePath(story.route);
  const related = stories.filter(s => s.article === story.article && s.id !== story.id);
  const slides = story.slides.map((slide, i) => `<figure class="edition-slide" role="group"
    aria-label="Slide ${i + 1} of ${story.slides.length}">
    <img src="${base}/${i + 1}.webp" width="1080" height="1080" alt="${escape(slide.title)}"
      loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async"></figure>`).join('\n');
  const transcript = story.slides.map((slide, i) =>
    `<li><h4>${i + 1}. ${escape(slide.title)}</h4><p>${escape(slide.text)}</p></li>`).join('');
  const links = story.sources.map(s => `<li><a href="${escape(s.url)}">${escape(s.label)}</a></li>`).join('');
  const credits = story.credits.map(c => `<li><a href="${escape(c.url)}">${escape(c.label)}</a>
    ${c.license ? `(<a href="${escape(c.license)}">licence</a>)` : ''}</li>`).join('');
  return `<section class="edition-reader" aria-labelledby="edition-title" data-edition>
    <p class="edition-meta">${escape(story.region)} · ${escape(story.topic)}</p>
    <h2 id="edition-title">${escape(story.title)}</h2>
    <div class="edition-track" id="edition-track" tabindex="0" role="region" aria-label="Scrollable slides">${slides}</div>
    <nav class="edition-controls" aria-label="Slide navigation" hidden>
      <button type="button" data-prev aria-label="Previous slide" aria-controls="edition-track">←</button>
      <span data-slide-count aria-live="polite" aria-atomic="true">1 / ${story.slides.length}</span>
      <button type="button" data-next aria-label="Next slide" aria-controls="edition-track">→</button>
    </nav>
    <details class="edition-text"><summary>Slide text, sources and image credits</summary>
      <ol>${transcript}</ol><h3>Sources</h3><ul>${links}</ul><h3>Image credits</h3><ul>${credits}</ul></details>
    <div class="edition-share"><h3>Share what you learnt</h3><p data-takeaway>${escape(story.takeaway)}</p>
      <div class="edition-actions">
        <a class="edition-linkedin" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" target="_blank" rel="noopener noreferrer">Share on LinkedIn ↗</a>
        <button type="button" data-copy hidden>Copy takeaway</button>
        <a href="${base}/${story.id}.pdf" download>Download slides (PDF)</a>
      </div><p class="edition-hint">To share all six slides on LinkedIn, attach the PDF to a document post.</p>
      <span role="status" data-copy-status></span>
    </div>
    ${related.length ? `<details class="edition-text"><summary>Other carousels in this article</summary><ul>${related.map(s=>`<li><a href="${articlePath(s.route)}">${escape(s.title)}</a></li>`).join('')}</ul></details>` : ''}
  </section>`;
}

export function renderEditorial(html: string, route: string) {
  if (route === 'blog') return html.replace('<!-- @editorial-index -->', indexCards());
  const story = stories.find(s => 'blog/' + s.route === route);
  if (!story) return html;
  const fields: Record<string, string> = {
    'og:image': origin + media(story.id) + '/1.webp',
    'og:title': story.title,
    'og:description': story.takeaway,
    'og:url': origin + articlePath(story.route),
  };
  const tags = Object.entries(fields).map(([key,value]) => `<meta property="${key}" content="${escape(value)}">`).join('\n');
  return html.replace(/<meta\b[^>]*property=["']og:(?:image|title|description|url)["'][^>]*>/gi, '')
    .replace('</head>', tags + '\n</head>')
    .replace('<!-- @editorial-gallery -->', gallery(story));
}
