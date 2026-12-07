import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { parseYamlSubset, renderMarkdown, findWikiLinks } from 'knowledge-wiki/lib';

test('frontmatter subset: scalars, lists and maps', () => {
  const d = parseYamlSubset([
    'title: "A: quoted"', 'order: 3', 'draft: false', 'tags: [a, "b c"]',
    'related:', '  - x', '  - y', 'specs:', '  Flash: 4 MB', '  "Odd: key": 1',
  ].join('\n'));
  assert.deepEqual(d, { title: 'A: quoted', order: 3, draft: false, tags: ['a', 'b c'], related: ['x', 'y'], specs: { Flash: '4 MB', 'Odd: key': 1 } });
});

test('wiki links resolve, keep anchors and labels', () => {
  const ctx = { resolve: (id) => (id === 'known' ? { url: '../known/', title: 'Known' } : null) };
  const { html } = renderMarkdown('See [[known]], [[known#specs|the specs]] and [[missing]].', ctx);
  assert.match(html, /href="\.\.\/known\/">Known<\/a>/);
  assert.match(html, /href="\.\.\/known\/#specs">the specs<\/a>/);
  assert.match(html, /class="broken-link"/);
  assert.deepEqual(findWikiLinks('[[a]] [[b#c|d]] [[a]]'), ['a', 'b']);
});

test('headings get stable, unique anchors', () => {
  const { headings } = renderMarkdown('## Steps {#steps}\n## Notes\n## Notes', { resolve: () => null });
  assert.deepEqual(headings.map((h) => h.id), ['steps', 'notes', 'notes-2']);
});

test('build succeeds and writes HTML, data, robots.txt and llms.txt', () => {
  execFileSync('node', ['node_modules/knowledge-wiki/bin/knowledge.mjs', 'build'], { env: { ...process.env, OUT_DIR: 'dist-test' } });
  try {
    const index = JSON.parse(fs.readFileSync('dist-test/data/index.json', 'utf8'));
    assert.ok(index.resources.length > 0);
    for (const r of index.resources) {
      assert.ok(fs.existsSync(`dist-test/${r.section}/${r.id}/index.html`), r.id);
      assert.ok(fs.existsSync(`dist-test/data/resources/${r.id}.json`), r.id);
      assert.ok(fs.existsSync(`dist-test/id/${r.id}/index.html`), r.id);
    }
    assert.match(fs.readFileSync('dist-test/robots.txt', 'utf8'), /Allow: \/(\S+\/)?data\//);
    assert.ok(fs.existsSync('dist-test/llms.txt'));
  } finally {
    fs.rmSync('dist-test', { recursive: true, force: true });
  }
});

test('html preview fences call ctx.preview with title, height and code', () => {
  const calls = [];
  const ctx = { resolve: () => null, preview: (code, o) => { calls.push({ code, ...o }); return '<figure>live</figure>'; } };
  const { html } = renderMarkdown('```html preview height=300 "Sizes"\n<b>x</b>\n```\n\n```html\n<i>plain</i>\n```', ctx);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].code, '<b>x</b>');
  assert.equal(calls[0].title, 'Sizes');
  assert.equal(calls[0].height, 300);
  assert.match(calls[0].pre, /&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(html, /<figure>live<\/figure>/);
  assert.match(html, /<pre><code class="language-html">&lt;i&gt;plain/);
});

test('kbd is the only raw tag allowed in prose', () => {
  const { html } = renderMarkdown('Press <kbd>Esc</kbd>, not <script>x</script>.', { resolve: () => null });
  assert.match(html, /<kbd>Esc<\/kbd>/);
  assert.match(html, /&lt;script&gt;/);
});

test('components publish code, demos and tokens', () => {
  execFileSync('node', ['node_modules/knowledge-wiki/bin/knowledge.mjs', 'build'], { env: { ...process.env, OUT_DIR: 'dist-test-c' } });
  try {
    assert.ok(fs.existsSync('dist-test-c/data/tokens.css'));
    const index = JSON.parse(fs.readFileSync('dist-test-c/data/index.json', 'utf8'));
    for (const r of index.resources.filter((x) => ['component', 'pattern'].includes(x.type))) {
      const full = JSON.parse(fs.readFileSync(`dist-test-c/data/resources/${r.id}.json`, 'utf8'));
      assert.ok(full.code.html, `${r.id} has html`);
      assert.ok(fs.existsSync(`dist-test-c/${r.section}/${r.id}/demo.html`), `${r.id} demo`);
      assert.ok(fs.existsSync(`dist-test-c/data/components/${r.id}.html`), `${r.id} raw html`);
    }
    // A demo loads the CSS of the components it requires before its own.
    const card = fs.readFileSync('dist-test-c/layout/cards/demo.html', 'utf8');
    assert.ok(card.indexOf('button.css') > -1 && card.indexOf('button.css') < card.indexOf('cards.css'));
    // Tools get copy-ready code: no preview frames, variants split out, bundles in load order, a licence.
    assert.equal(index.license, 'MIT');
    for (const r of index.resources.filter((x) => ['component', 'pattern'].includes(x.type))) {
      const full = JSON.parse(fs.readFileSync(`dist-test-c/data/resources/${r.id}.json`, 'utf8'));
      const snippets = [full.code.html, ...(full.variants || []).map((v) => v.html)];
      assert.ok(snippets.every((h) => !/class="[^"]*\bui-demo-/.test(h)), `${r.id}: no demo-kit classes in published HTML`);
      assert.ok(full.license, `${r.id} has a license`);
      assert.equal(full.install.order[0], 'tokens');
      assert.equal(full.install.order.at(-1), r.id);
      assert.ok(fs.existsSync(`dist-test-c/data/bundles/${r.id}.css`) && fs.existsSync(`dist-test-c/data/bundles/${r.id}.html`), `${r.id} bundle`);
    }
    const nav = JSON.parse(fs.readFileSync('dist-test-c/data/resources/side-navigation.json', 'utf8'));
    assert.ok(nav.variants.length > 1 && nav.variants.every((v) => v.id && v.title && v.html));
    const bundle = fs.readFileSync('dist-test-c/data/bundles/input-fields.css', 'utf8');
    assert.ok(bundle.indexOf('--- tokens ---') < bundle.indexOf('--- text-field ---') && bundle.indexOf('--- text-field ---') < bundle.indexOf('--- input-fields ---'));
    // Agents get a token reference, a choosing guide and the rules for new UI.
    const tokens = JSON.parse(fs.readFileSync('dist-test-c/data/tokens.json', 'utf8')).tokens;
    assert.ok(tokens.length > 40 && tokens.every((t) => t.name.startsWith('--ui-') && t.group && t.value));
    assert.ok(tokens.find((t) => t.name === '--ui-palette-accent').dark, 'dark values are listed');
    const llms = fs.readFileSync('dist-test-c/llms.txt', 'utf8');
    for (const h of ['## Choosing a component', '## Design tokens', '## Rules for building new UI with this library']) assert.ok(llms.includes(h), h);
    assert.ok(nav.useWhen && nav.avoidWhen);
    // Page weight: palettes and themes for the site are separate files loaded on demand, and card previews load when near the viewport.
    assert.ok(fs.statSync('dist-test-c/assets/custom.css').size < 40_000, 'custom.css holds no per-theme CSS');
    assert.ok(fs.existsSync('dist-test-c/assets/looks/liquid-glass.css'));
    const home = fs.readFileSync('dist-test-c/index.html', 'utf8');
    assert.ok(!/<span class="live-thumb"[^>]*><iframe src=/.test(home), 'card previews start without a src');
    // llms-full.txt stays small enough for a context window: long demo markup and the CSS/JS are linked.
    assert.ok(fs.statSync('dist-test-c/llms-full.txt').size < 200_000, 'llms-full.txt under 200 KB');
  } finally {
    fs.rmSync('dist-test-c', { recursive: true, force: true });
  }
});

test('frontmatter strips inline comments but keeps hex values', () => {
  const d = parseYamlSubset(['type: component   # a comment', 'tags: [a, b]  # c', 'colors:', '  Moss: "#2f7d5b"', '  Sand: #e9dcc3  # warm', 'title: "Issue # 3"'].join('\n'));
  assert.deepEqual(d, { type: 'component', tags: ['a', 'b'], colors: { Moss: '#2f7d5b', Sand: '#e9dcc3' }, title: 'Issue # 3' });
});
