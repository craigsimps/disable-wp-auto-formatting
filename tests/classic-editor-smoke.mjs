// Requires a temporary administrator, a draft, and the real Classic Editor plugin.
// Hold the site's coordination lock when shared; see the release notes for setup/cleanup.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fixture = JSON.parse(fs.readFileSync(process.env.DWAF_SMOKE_FIXTURE, 'utf8'));
assert.ok(process.env.WP_PATH, 'Set WP_PATH to the test WordPress installation');
assert.ok(process.env.WP_URL, 'Set WP_URL to that installation’s URL');
const site = process.env.WP_URL;
const wp = (...args) => execFileSync('wp', [`--path=${process.env.WP_PATH}`, ...args], { encoding: 'utf8' });
const activePlugins = () => Object.values(JSON.parse(wp('option', 'get', 'active_plugins', '--format=json')));
const initiallyActive = activePlugins();
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('dialog', dialog => dialog.accept());
const results = [];

try {
  await page.goto(`${site}/wp-login.php`);
  await page.locator('#user_login').fill(fixture.username);
  await page.locator('#user_pass').fill(fixture.password);
  await page.locator('#wp-submit').click();
  await page.waitForURL('**/wp-admin/**');
  for (const active of [false, true]) {
    wp('plugin', active ? 'activate' : 'deactivate', 'disable-wp-auto-formatting');
    await page.goto(`${site}/wp-admin/post.php?post=${fixture.post_id}&action=edit`);
    await page.waitForFunction(() => window.tinymce?.get('content')?.initialized);
    assert.equal(await page.locator('body').evaluate(el => el.classList.contains('block-editor-page')), false);
    const plugins = await page.evaluate(() => tinymce.get('content').settings.plugins);
    assert.equal(plugins.split(',').includes('wptextpattern'), !active);
    const body = page.frameLocator('#content_ifr').locator('body');
    await page.evaluate(() => { const e = tinymce.get('content'); e.setContent(''); e.focus(); });
    await body.click();
    await body.pressSequentially('## Heading');
    await body.press('Enter');
    if (!active) await body.locator('h2').waitFor();
    const heading = await body.innerHTML();
    assert.equal(heading.includes('<h2>Heading</h2>'), !active);
    if (active) assert.match(heading, /## Heading/);
    await page.evaluate(() => { const e = tinymce.get('content'); e.setContent(''); e.focus(); });
    await body.pressSequentially('*');
    await body.press('Space');
    // wptextpattern defers its Space transform with setTimeout().
    if (!active) await body.locator('ul').waitFor();
    const list = await body.innerHTML();
    assert.equal(list.includes('<ul>'), !active);
    if (active) assert.match(list, /\*/);
    results.push({ editor: 'Classic Editor', active, plugins, heading, list });
  }

  // Gutenberg's independent transform remains available with this plugin active.
  wp('plugin', 'deactivate', 'classic-editor');
  await page.goto(`${site}/wp-admin/post.php?post=${fixture.post_id}&action=edit`);
  await page.waitForFunction(() => window.wp?.data?.select('core/block-editor'));
  await page.evaluate(() => {
    wp.data.dispatch('core/block-editor').resetBlocks([wp.blocks.createBlock('core/paragraph')]);
    wp.data.dispatch('core/preferences').set('core/edit-post', 'welcomeGuide', false);
  });
  await page.locator('iframe[name="editor-canvas"], .block-editor-block-list__layout').first().waitFor();
  const editorRoot = await page.locator('iframe[name="editor-canvas"]').count()
    ? page.frameLocator('iframe[name="editor-canvas"]')
    : page;
  const paragraph = editorRoot.locator('.block-editor-block-list__layout [contenteditable="true"]').first();
  await paragraph.click();
  await paragraph.pressSequentially('##');
  await paragraph.press('Space');
  await page.waitForFunction(() => wp.data.select('core/block-editor').getBlocks()[0]?.name === 'core/heading');
  const block = await page.evaluate(() => {
    const { name, attributes } = wp.data.select('core/block-editor').getBlocks()[0];
    return { name, level: attributes.level };
  });
  assert.deepEqual(block, { name: 'core/heading', level: 2 });
  results.push({ editor: 'block editor', active: true, block });
} finally {
  console.log(JSON.stringify(results, null, 2));
  await browser.close();
  for (const slug of ['classic-editor', 'disable-wp-auto-formatting']) {
    const plugin = `${slug}/${slug}.php`;
    const wanted = initiallyActive.includes(plugin);
    if (activePlugins().includes(plugin) !== wanted) {
      wp('plugin', wanted ? 'activate' : 'deactivate', slug);
    }
  }
}
