import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

const plugin = 'dsh-ui-motion';
const requiredFiles = [
  'package.json', 'index.js', 'client.js', 'cordis.patch.yml', 'icon.svg',
  'locale/en.json', 'locale/zh.json', 'LICENSE', 'README.md', 'README.zh-CN.md',
];

function checkVersion(tag, archive) {
  const { name, version } = JSON.parse(readFileSync('package.json', 'utf8'));
  if (name !== plugin || !/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(tag) || tag !== 'v' + version) {
    throw new Error('Release tag must match the stable version in ' + plugin + '/package.json');
  }
  if (basename(archive) !== plugin + '-' + version + '.tgz') {
    throw new Error('Archive filename does not match ' + tag);
  }
}

function checkContents(archive) {
  const listing = execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' });
  const files = listing.trim().split(/\r?\n/).filter(path => !path.endsWith('/'));
  const missing = requiredFiles.filter(file => !files.includes('package/' + file));
  if (missing.length) throw new Error('Missing files: ' + missing.join(', '));
  if (files.length !== requiredFiles.length) throw new Error('Unexpected or duplicate files in archive');

  for (const file of requiredFiles) {
    const packed = execFileSync('tar', ['-xOzf', archive, 'package/' + file]);
    if (!packed.equals(readFileSync(file))) {
      throw new Error(file === 'package.json' ? 'Packaged manifest differs from package.json' : 'Stale file: ' + file);
    }
  }
}

function writeDownloads(archive) {
  const bytes = readFileSync(archive);
  const digest = createHash('sha256').update(bytes).digest('hex');
  const alias = plugin + '.tgz';
  const sums = [basename(archive), alias].map(file => digest + '  ' + file + '\n');
  writeFileSync(join(dirname(archive), alias), bytes);
  writeFileSync(join(dirname(archive), 'SHA256SUMS'), sums.join(''));
}

const [tag, archive] = process.argv.slice(2);
checkVersion(tag, archive);
checkContents(archive);
writeDownloads(archive);
