import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { manifest } from '../scripts/manifest.mjs'
import pkg from '../package.json' with { type: 'json' }
import config from '../src-tauri/tauri.conf.json' with { type: 'json' }

test('release versions, signing configuration and update location agree', async () => {
  assert.equal(pkg.version, config.version)
  const cargo = await readFile('src-tauri/Cargo.toml', 'utf8')
  assert.equal(cargo.match(/^version = "([^"]+)"/m)[1], pkg.version)
  const updater = config.plugins.updater
  assert.equal(updater.requireSignedVersion, true)
  assert.match(Buffer.from(updater.pubkey, 'base64').toString(), /minisign public key/)
  assert.deepEqual(updater.endpoints, [
    'https://github.com/itskabanov/tinyvoice/releases/latest/download/latest.json',
  ])
})

test('draft release requires a matching tag and a signature for each installer', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'tinyvoice-manifest-'))
  t.after(() => rm(dir, { recursive: true }))
  const tag = 'v' + pkg.version
  const inputs = {
    'darwin-aarch64': 'tinyvoice.app.tar.gz',
    'windows-x86_64-nsis': 'tinyvoice-setup.exe',
    'windows-x86_64-portable': 'tinyvoice_x64-portable.zip',
    'linux-x86_64-appimage': 'tinyvoice.AppImage',
    'linux-x86_64-deb': 'tinyvoice.deb',
    'linux-x86_64-rpm': 'tinyvoice.rpm',
  }
  await assert.rejects(manifest(dir, 'v9.8.7'), /Tag/)
  await assert.rejects(manifest(dir, tag), /Expected one installer/)
  for (const [target, file] of Object.entries(inputs)) {
    await writeFile(join(dir, file), 'test installer')
    await writeFile(join(dir, file + '.sig'), 'signature-' + target + '\n')
  }
  const result = await manifest(dir, tag)
  assert.equal(result.version, pkg.version)
  for (const [target, file] of Object.entries(inputs)) {
    assert.equal(
      result.platforms[target].url,
      'https://github.com/itskabanov/tinyvoice/releases/download/' + tag + '/' + file,
    )
    assert.equal(result.platforms[target].signature, 'signature-' + target)
  }
  await writeFile(join(dir, 'tinyvoice.deb.sig'), '')
  await assert.rejects(manifest(dir, tag), /Missing signature/)
})
