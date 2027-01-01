import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const origin = 'https://marbleslides.email';
const siteRoot = fileURLToPath(new URL('../dist/', import.meta.url));

async function listFiles(parent = '') {
    const paths = [];
    for (const entry of await readdir(join(siteRoot, parent), { withFileTypes: true })) {
        const path = parent + entry.name;
        if (entry.isDirectory()) paths.push(...await listFiles(path + '/'));
        else paths.push('/' + path);
    }
    return paths;
}

function attributes(tag) {
    return Object.fromEntries([...tag.matchAll(/([a-z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)]
        .map(([, name, double, single]) => [name.toLowerCase(), double ?? single]));
}

function getTags(html, tag) {
    return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'gi'))].map(match => attributes(match[0]));
}

function textOf(html, tag) {
    return html.match(new RegExp(`<${tag}\\b[^>]*>([^<]+)</${tag}>`, 'i'))?.[1].trim();
}

function metadata(head, key, attribute = 'name') {
    const matches = getTags(head, 'meta').filter(meta => meta[attribute] === key);
    assert.equal(matches.length, 1, `Expected one ${key} meta tag`);
    assert.ok(matches[0].content?.trim(), `Empty ${key} meta tag`);
    return matches[0].content;
}

function localUrl(href, from) {
    if (!href) return null;
    const url = new URL(href.replaceAll('&amp;', '&'), origin + from);
    return url.origin === origin ? url : null;
}

let files;
try {
    files = new Set(await listFiles());
} catch (error) {
    if (error.code === 'ENOENT') throw new Error('Run npm run build before checking SEO.', { cause: error });
    throw error;
}

const read = path => readFile(join(siteRoot, path.slice(1)), 'utf8');
const pages = new Map([...files].filter(file => file.endsWith('/index.html'))
    .map(file => [file.slice(0, -'index.html'.length), file]));
const sitemap = await read('/sitemap.xml');
const sitemapUrls = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(([, url]) => url);
assert.deepEqual(
    sitemapUrls.sort(),
    [...pages.keys()].map(route => origin + route).sort(),
    'Sitemap URLs must match the deployable index pages exactly.'
);
const robots = await read('/robots.txt');
assert.match(robots, /^Sitemap:\s+https:\/\/marbleslides\.email\/sitemap\.xml\s*$/m);
assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/m, 'robots.txt blocks the whole site.');
const missing = await read('/404.html');
assert.match(metadata(missing.split('</head>')[0], 'robots'), /\bnoindex\b/);

const links = new Map();
const titles = new Set();
const descriptions = new Set();
for (const [route, file] of pages) {
    const html = await read(file);
    const [head, body] = html.split('</head>');
    const canonical = origin + route;
    assert.ok(head && body, `${route} has no complete HTML document.`);
    const titlesOnPage = [...head.matchAll(/<title\b/gi)];
    const title = textOf(head, 'title');
    assert.ok(title && titlesOnPage.length === 1, `${route} needs exactly one title.`);
    assert.ok(!titles.has(title), `Duplicate title on ${route}`);
    titles.add(title);
    const description = metadata(head, 'description');
    assert.ok(!descriptions.has(description), `Duplicate description on ${route}`);
    descriptions.add(description);
    assert.equal([...body.matchAll(/<h1\b/gi)].length, 1, `${route} should have a single main heading.`);
    assert.doesNotMatch(head, /https?:\/\/[^/"\s]+\.netlify\.app/i, `Legacy hostname in ${route} metadata.`);

    const canonicals = getTags(head, 'link').filter(link => link.rel === 'canonical');
    assert.deepEqual(canonicals.map(link => link.href), [canonical], `Invalid canonical for ${route}`);
    assert.doesNotMatch(metadata(head, 'robots'), /\b(?:noindex|nofollow)\b/i);
    assert.equal(metadata(head, 'og:url', 'property'), canonical);
    assert.equal(metadata(head, 'og:title', 'property'), title);
    assert.equal(metadata(head, 'og:description', 'property'), description);
    assert.equal(metadata(head, 'twitter:title'), title);
    assert.equal(metadata(head, 'twitter:description'), description);
    assert.equal(metadata(head, 'twitter:card'), 'summary_large_image');
    const image = metadata(head, 'og:image', 'property');
    assert.equal(metadata(head, 'twitter:image'), image);
    const imageUrl = localUrl(image, route);
    assert.ok(imageUrl && files.has(imageUrl.pathname), `Social image missing for ${route}`);
    assert.equal(metadata(head, 'twitter:image:alt'), metadata(head, 'og:image:alt', 'property'));
    for (const key of ['og:image:width', 'og:image:height']) {
        assert.match(metadata(head, key, 'property'), /^[1-9]\d*$/);
    }

    const markup = [...head.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    assert.equal(markup.length, 1, `Expected one JSON-LD block on ${route}`);
    const data = JSON.parse(markup[0][1]);
    assert.equal(data['@context'], 'https://schema.org');
    if (route === '/') {
        for (const type of ['WebSite', 'WebApplication']) {
            assert.equal(data['@graph'].find(node => node['@type'] === type)?.url, type === 'WebApplication' ? origin + '/play/' : canonical);
        }
    } else {
        const trail = data['@graph'].find(node => node['@type'] === 'BreadcrumbList').itemListElement;
        assert.equal(data['@graph'].find(node => node['@type'] === 'WebPage')?.url, canonical);
        assert.equal(trail.at(-1).item, canonical);
        trail.forEach((crumb, index) => {
            assert.equal(crumb.position, index + 1);
            const item = localUrl(crumb.item, route);
            assert.ok(crumb.name && item && pages.has(item.pathname), `Invalid breadcrumb on ${route}`);
        });
    }

    const destinations = [];
    for (const link of getTags(body, 'a')) {
        const url = localUrl(link.href, route);
        if (!url) continue;
        assert.ok(pages.has(url.pathname) || files.has(url.pathname), `Broken link on ${route}: ${link.href}`);
        if (pages.has(url.pathname)) destinations.push(url.pathname);
    }
    links.set(route, destinations);
}

const visited = new Set();
const pending = ['/'];
while (pending.length) {
    const route = pending.pop();
    if (visited.has(route)) continue;
    visited.add(route);
    pending.push(...links.get(route));
}
assert.deepEqual([...visited].sort(), [...pages.keys()].sort(), 'An indexable page is orphaned from the homepage.');

console.log(`SEO audit passed for ${pages.size} indexable pages.`);
console.log('Checked sitemap, robots, canonicals, titles, descriptions, social previews, JSON-LD, internal links, and 404 metadata.');
