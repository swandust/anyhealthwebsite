import { defineConfig, type Plugin } from 'vite';
import { resolve, relative } from 'path';
import { readFileSync, existsSync } from 'fs';
import { editorialRoutes, renderEditorial } from './build/editorial';

const root = __dirname;

/** Inlines `<!-- @include partials/xxx.html -->` markers into every page. */
function includePartials(): Plugin {
  return {
    name: 'include-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        const route = relative(root, context.filename).replaceAll('\\', '/').replace(/\.html$/, '');
        html = html.replace(/<!-- @article ([\w-]+) -->/, (_, article) =>
          readFileSync(resolve(root, 'blog', article + '.html'), 'utf-8'));
        return renderEditorial(html, route).replace(/<!--\s*@include\s+([\w./-]+)\s*-->/g, (_m, file) =>
          readFileSync(resolve(root, file), 'utf-8'),
        );
      },
    },
  };
}

/** Dev-server rewrite so clean URLs (/about, /blog/slug) resolve to .html files, matching Vercel's cleanUrls. */
function cleanUrls(): Plugin {
  return {
    name: 'clean-urls',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = (req.url ?? '/').split('?')[0];
        if (url !== '/' && !url.includes('.')) {
          const candidate = url.replace(/\/$/, '') + '.html';
          if (existsSync(resolve(root, candidate.slice(1)))) req.url = candidate;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [includePartials(), cleanUrls()],
  build: {
    rollupOptions: {
      input: {
        ...Object.fromEntries(editorialRoutes.map(route => ['edition-' + route, resolve(root, 'blog', route + '.html')])),
        index: resolve(root, 'index.html'),
        about: resolve(root, 'about.html'),
        contact: resolve(root, 'contact.html'),
        privacy: resolve(root, 'privacy.html'),
        blog: resolve(root, 'blog.html'),
        'blog-ai-clinics': resolve(root, 'blog/ai-for-clinics-what-practices-need.html'),
        'blog-ambulance': resolve(root, 'blog/non-emergency-ambulance-coordination.html'),
        'blog-crm': resolve(root, 'blog/healthcare-crm-patient-engagement.html'),
      },
    },
  },
});
