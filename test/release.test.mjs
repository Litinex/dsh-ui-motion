import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, execSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const { name, version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const tag = 'v' + version;

function packRelease(t) {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-release-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execSync('npm pack --ignore-scripts --silent', {
    cwd: root, env: { ...process.env, npm_config_pack_destination: dir },
  });
  return {
    dir,
    archive: join(dir, name + '-' + version + '.tgz'),
    stable: join(dir, 'dsh-ui-motion.tgz'),
    sums: join(dir, 'SHA256SUMS'),
  };
}

function prepare({ archive }, releaseTag = tag) {
  const script = join(root, 'scripts/release.mjs');
  return spawnSync(process.execPath, [script, releaseTag, archive], { cwd: root, encoding: 'utf8' });
}

function expectRejection(files, message, releaseTag) {
  const result = prepare(files, releaseTag);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, message);
  assert.equal(existsSync(files.stable), false);
  assert.equal(existsSync(files.sums), false);
}

test('a real npm package produces identical versioned and Market downloads with both checksums', t => {
  const files = packRelease(t);
  const original = readFileSync(files.archive);
  const result = prepare(files);

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(readFileSync(files.archive), original);
  assert.deepEqual(readFileSync(files.stable), original);
  const hash = createHash('sha256').update(original).digest('hex');
  assert.equal(readFileSync(files.sums, 'utf8'),
    hash + '  dsh-ui-motion-' + version + '.tgz\n' + hash + '  dsh-ui-motion.tgz\n');
});

test('a different version, prerelease or malformed tag cannot publish a stable package', t => {
  const files = packRelease(t);
  for (const invalid of [tag + '0', tag + '-beta.1', version, 'v01.2.3']) {
    expectRejection(files, /release tag/i, invalid);
  }
});

function modifyPackage(files, change) {
  execFileSync('tar', ['-xzf', files.archive, '-C', files.dir]);
  change(join(files.dir, 'package'));
  execFileSync('tar', ['-czf', files.archive, '-C', files.dir, 'package']);
}

test('a renamed archive with the wrong package name or version never reaches the Market', t => {
  for (const change of [{ name: 'other' }, { version: version + '-beta.1' }]) {
    const files = packRelease(t);
    modifyPackage(files, folder => {
      const path = join(folder, 'package.json');
      const manifest = JSON.parse(readFileSync(path, 'utf8'));
      writeFileSync(path, JSON.stringify({ ...manifest, ...change }));
    });
    expectRejection(files, /manifest/i);
  }
});

test('an incomplete archive with matching metadata cannot be published', t => {
  const files = packRelease(t);
  modifyPackage(files, folder => rmSync(join(folder, 'client.js')));
  expectRejection(files, /client\.js|missing files/i);
});
