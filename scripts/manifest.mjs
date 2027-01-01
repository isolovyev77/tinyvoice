import { readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import pkg from '../package.json' with { type: 'json' }

const targets = {
  'darwin-aarch64': '.app.tar.gz',
  'windows-x86_64-nsis': '.exe',
  'windows-x86_64-portable': '_x64-portable.zip',
  'linux-x86_64-appimage': '.AppImage',
  'linux-x86_64-deb': '.deb',
  'linux-x86_64-rpm': '.rpm',
}

export async function manifest(dir, tag, required = Object.keys(targets)) {
  if (tag !== 'v' + pkg.version) throw Error('Tag and app version must match')
  const files = await readdir(dir)
  const platforms = {}
  for (const target of required) {
    const candidates = files.filter((file) => file.endsWith(targets[target]))
    if (candidates.length !== 1) throw Error('Expected one installer for ' + target)
    const file = basename(candidates[0])
    const signature = (await readFile(join(dir, file + '.sig'), 'utf8')).trim()
    if (!signature) throw Error('Missing signature for ' + file)
    platforms[target] = {
      url:
        'https://github.com/itskabanov/tinyvoice/releases/download/' +
        tag +
        '/' +
        encodeURIComponent(file),
      signature,
    }
  }
  return { version: pkg.version, platforms }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const dir = process.argv[2]
  const local = process.argv[3] === '--test-macos'
  const output = local
    ? await manifest(dir, 'v' + pkg.version, ['darwin-aarch64'])
    : await manifest(dir, process.env.GITHUB_REF_NAME)
  await writeFile(
    join(dir, local ? 'local-check.json' : 'latest.json'),
    JSON.stringify(output, null, 2) + '\n',
  )
}
