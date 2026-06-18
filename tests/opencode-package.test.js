#!/usr/bin/env node
// Smoke test: the npm package entry point (.opencode/plugins/ponytail.mjs) resolves and behaves.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ponytail-pkg-'));
process.env.XDG_CONFIG_HOME = tmp;
delete process.env.PONYTAIL_DEFAULT_MODE;

let loadPlugin;
test.before(async () => {
  const url = pathToFileURL(path.join(__dirname, '..', '.opencode', 'plugins', 'ponytail.mjs'));
  loadPlugin = (await import(url)).default;
});

function transform(hooks) {
  const output = { system: [] };
  return hooks['experimental.chat.system.transform']({ model: {} }, output).then(() => output.system);
}

test('package entry point exports a function', async () => {
  assert.equal(typeof loadPlugin, 'function');
});

test('package entry point injects the ruleset at default mode', async () => {
  const hooks = await loadPlugin({});
  const system = await transform(hooks);
  assert.equal(system.length, 1);
  assert.match(system[0], /PONYTAIL MODE ACTIVE — level: full/);
});

test('package entry point persists /ponytail off', async () => {
  const hooks = await loadPlugin({});
  await hooks['command.execute.before']({ command: 'ponytail', arguments: 'off', sessionID: 's' });
  const system = await transform(hooks);
  assert.deepEqual(system, []);
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
