import { copyFile, mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const publicFiles = [
    'index.html', 'play/index.html', 'challenges/index.html', 'studio/index.html', 'updates/index.html', 'legacy-play.js', 'challenge-data.mjs', 'challenge-ui.mjs', 'studio.mjs', 'challenge-graph.mjs', '404.html', 'about/index.html', 'contact/index.html', 'privacy/index.html',
    'learn/index.html', 'learn/slope-intercept/index.html', 'learn/parabolas/index.html',
    'learn/domain-and-range/index.html', 'learn/waves/index.html', 'explore/index.html', 'graph-lab.js',
    'learn/coordinate-plane/index.html', 'learn/transformations/index.html', 'learn/intersections/index.html', 'learn/track-design/index.html', 'learn/circles-conics/index.html', 'learn/exponential-logarithmic/index.html', 'learn/rational-graphs/index.html', 'learn/calculus-motion/index.html', 'practice/index.html', 'classroom/index.html',
    'practice.js', 'classroom.js',
    'styles.css', 'icon-192.png', 'icon-512.png', 'marbleslides-preview.jpg',
    'analytics.js', 'puzzles.js', 'game-storage.js', 'physics.js', 'equations.js',
    'ui.js', 'mathKeyboard.js', 'game.js', 'site.webmanifest', 'robots.txt', 'sitemap.xml',
    'ads.txt'
];
const outputs = new Map(publicFiles.map(file => [file, file]));
outputs.set('examples/index.html', 'examples.html');

if (!process.argv.includes('--serve')) {
    await Promise.all([...outputs].map(async ([destination, source]) => {
        const output = join(dist, destination);
        await mkdir(dirname(output), { recursive: true });
        await copyFile(join(root, source), output);
    }));
    console.log(`Built ${outputs.size} static files in dist.`);
} else {
    const useDist = process.argv.includes('--dist');
    const types = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'text/javascript; charset=utf-8',
        '.mjs': 'text/javascript; charset=utf-8',
        '.txt': 'text/plain; charset=utf-8',
        '.xml': 'application/xml; charset=utf-8',
        '.webmanifest': 'application/manifest+json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg'
    };
    const server = createServer(async (request, response) => {
        try {
            const path = new URL(request.url, 'http://localhost').pathname.slice(1);
            const normalized = path.replace(/\/$/, '');
            const file = path === 'examples.html'
                ? 'examples/index.html'
                : outputs.has(path) ? path : `${normalized ? normalized + '/' : ''}index.html`;
            const found = outputs.has(file) && file !== '404.html';
            const selected = found ? file : '404.html';
            const content = await readFile(join(useDist ? dist : root, useDist ? selected : outputs.get(selected)));
            response.writeHead(found ? 200 : 404, {
                'Content-Type': types[extname(selected)],
                'Cache-Control': 'no-store'
            });
            response.end(request.method === 'HEAD' ? undefined : content);
        } catch (error) {
            console.error(error.message);
            response.writeHead(500).end('Unable to serve this page.');
        }
    });
    const port = Number(process.env.PORT || (useDist ? 4173 : 5173));
    server.listen(port, '127.0.0.1', () => console.log(`Marbleslides is running on http://127.0.0.1:${server.address().port}`));
}
