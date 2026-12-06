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
    assert.match(fs.readFileSync('dist-test/robots.txt', 'utf8'), /Allow: \/data\//);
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
    const card = fs.readFileSync('dist-test-c/data-display/card/demo.html', 'utf8');
    assert.ok(card.indexOf('button.css') > -1 && card.indexOf('button.css') < card.indexOf('card.css'));
  } finally {
    fs.rmSync('dist-test-c', { recursive: true, force: true });
  }
});

test('frontmatter strips inline comments but keeps hex values', () => {
  const d = parseYamlSubset(['type: component   # a comment', 'tags: [a, b]  # c', 'colors:', '  Moss: "#2f7d5b"', '  Sand: #e9dcc3  # warm', 'title: "Issue # 3"'].join('\n'));
  assert.deepEqual(d, { type: 'component', tags: ['a', 'b'], colors: { Moss: '#2f7d5b', Sand: '#e9dcc3' }, title: 'Issue # 3' });
});
