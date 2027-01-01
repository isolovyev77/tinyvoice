import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { installers, platform, packagesFor } from '../platform.mjs'
import { formatCount, parseRelease, parseStars, totalDownloads } from '../github.mjs'
import { languages, seo, translations, downloadLabel } from '../locales.mjs'

test('Chooses a compatible desktop package or offers the manual selector', () => {
  assert.equal(platform({ platform: 'MacIntel' }).type, 'DMG')
  assert.equal(
    platform({ platform: 'Win32', userAgent: 'Windows NT 10.0; Win64; x64' }).type,
    'EXE',
  )
  assert.equal(platform({ userAgentData: { platform: 'Linux' } }).type, 'AppImage')
  assert.equal(platform({ platform: 'MacIntel', maxTouchPoints: 5 }), null)
  assert.equal(platform({ platform: 'MacIntel' }, { architecture: 'x86' }), null)
  assert.equal(platform({ platform: 'Linux aarch64' }), null)
  assert.equal(platform({ userAgent: 'Android Linux' }), null)
  assert.equal(platform({ platform: 'Linux', userAgent: 'CrOS x86_64' }), null)
  assert.equal(platform({ platform: 'Win32' }, { bitness: '32' }), null)
  assert.equal(platform({}), null)
})

test('Counts all public release files across pages and rejects incomplete data', async () => {
  const release = { assets: [{ download_count: 4 }, { download_count: 3 }] }
  const load = async (path) =>
    path.endsWith('page=1') ? Array(100).fill(release) : [release, { ...release, draft: true }]
  assert.equal(await totalDownloads(undefined, load), 707)
  for (const value of [
    null,
    { message: 'Rate limited' },
    [{}],
    [{ assets: [{ download_count: -1 }] }],
  ]) {
    assert.equal(await totalDownloads(undefined, async () => value), null)
  }
})

test('Formats download milestones and localized labels', () => {
  assert.deepEqual([999, 1000, 1200, 15000, 999999, 1300000].map(formatCount), [
    '999',
    '1K',
    '1.2K',
    '15K',
    '1M',
    '1.3M',
  ])
  assert.deepEqual(
    [1, 2, 11, 21, 112, 1201].map((n) => downloadLabel('ru', n)),
    ['скачивание', 'скачивания', 'скачиваний', 'скачивание', 'скачиваний', 'скачиваний'],
  )
  for (const lang of Object.keys(languages)) {
    assert.ok(downloadLabel(lang, 1200))
    assert.ok(translations[lang].downloads)
    const html = readFileSync('dist/' + lang + '/index.html', 'utf8')
    assert.ok(html.includes('aria-label="' + translations[lang].downloads + '"'))
    assert.ok(!html.includes('img.shields.io'))
  }
})

test('Displays a short star count and rejects malformed responses', () => {
  assert.deepEqual([0, 999, 1000, 1300, 12500, 1200000].map(formatCount), [
    '0',
    '999',
    '1K',
    '1.3K',
    '12.5K',
    '1.2M',
  ])
  assert.equal(parseStars({ stargazers_count: 0 }), 0)
  assert.equal(parseStars({ message: 'Rate limited' }), null)
})

test('Accepts only stable uploaded installers from this repository', () => {
  const packages = packagesFor('2.1.0')
  const release = {
    tag_name: 'v2.1.0',
    assets: packages.map((pkg) => ({ state: 'uploaded', browser_download_url: pkg.href })),
  }
  assert.deepEqual(parseRelease(release).packages, packages)
  assert.equal(parseRelease({ ...release, prerelease: true }), null)
  assert.equal(parseRelease({ ...release, draft: true }), null)
  assert.equal(parseRelease({ ...release, tag_name: 'v0.0.1' }), null)
  assert.equal(
    parseRelease({
      ...release,
      assets: [{ state: 'uploaded', browser_download_url: 'https://example.com/x.exe' }],
    }),
    null,
  )
  release.assets.pop()
  assert.equal(parseRelease(release).packages.length, 5)
})

test('Offers a separate portable package alongside the Windows installer', () => {
  const portable = installers.find((pkg) => pkg.type === 'ZIP')
  assert.equal(portable.system, 'Windows')
  assert.match(portable.href, /_x64-portable\.zip$/)
  for (const [lang, t] of Object.entries(translations)) {
    const html = readFileSync('dist/' + lang + '/index.html', 'utf8')
    assert.equal(html.split(portable.href).length - 1, 2)
    assert.ok(t.portable && html.includes(t.portable))
    assert.match(t.a5, /EXE.*ZIP.*TinyVoice\.exe/)
  }
})

const text = (path) => readFileSync('dist/' + path, 'utf8')
test('Publishes only the website and publicly verifiable indexing metadata', () => {
  assert.equal(text('CNAME').trim(), 'tinyvoice.org')
  assert.ok(text('robots.txt').includes('https://tinyvoice.org/sitemap.xml'))
  assert.ok(
    !existsSync('dist/.git') && !existsSync('dist/.taste-skill') && !existsSync('dist/src-tauri'),
  )
  const key = readFileSync('indexnow.txt', 'utf8').trim()
  assert.equal(text(key + '.txt'), key)
  assert.equal(Object.keys(languages).length, 11)
  assert.equal((text('sitemap.xml').match(/<url>/g) || []).length, 12)
})

for (const lang of Object.keys(languages)) {
  test('Localized static content and social image for ' + lang, () => {
    const html = text(lang + '/index.html')
    const t = translations[lang]
    assert.equal(Object.keys(t).length, Object.keys(translations.en).length)
    assert.ok(
      html.includes(
        '<html lang="' + lang + '" dir="' + (['ar', 'ur'].includes(lang) ? 'rtl' : 'ltr') + '"',
      ),
    )
    assert.ok(html.includes(seo[lang][1]) && html.includes(seo[lang][2]))
    assert.ok(html.includes(t.q2) && html.includes(t.support) && html.includes(t.line1))
    assert.equal((html.match(/hreflang=/g) || []).length, 12)
    assert.ok(html.includes('rel="canonical" href="https://tinyvoice.org/' + lang + '/"'))
    const schema = JSON.parse(/<script type="application\/ld\+json">(.+?)<\/script>/.exec(html)[1])
    assert.ok(schema.featureList.includes(t.statsTitle))
    assert.ok(html.includes('data-panel="statsTitle"'))
    assert.ok(html.includes('data-feature="statistics"') && html.includes('id="statistics"'))
    for (const key of [
      'statsTitle',
      'statsText',
      'sampleWeek',
      'timeSaved',
      'words',
      'wpm',
      'dictations',
    ]) {
      assert.ok(t[key] && html.includes('data-t="' + key + '">' + t[key] + '<'), key)
    }
    assert.equal(schema.image, 'https://tinyvoice.org/share/' + lang + '.jpg')
    assert.ok(html.includes('property="og:image" content="' + schema.image + '"'))
    assert.ok(text('sitemap.xml').includes(schema.image))
    assert.equal(readFileSync('dist/share/' + lang + '.jpg').readUInt16BE(0), 0xffd8)
    for (const pkg of installers) assert.ok(html.includes(pkg.href))
    const wallet = text('assets/gram-qr.svg').match(/<title>([^<]+)<\/title>/)[1]
    assert.equal(wallet, 'UQC2Zg72IAKewj2icvbM7HJw58I5s7Mxs6ouTjug4KYntIpK')
    assert.equal(html.split('</span><span>').join('').split(wallet).length, 3)
    for (const [, file] of html.matchAll(
      /(?:href|src)="\/(assets\/[^"?#]+|[a-z]+\.(?:js|css))["?#]/g,
    ))
      assert.ok(existsSync('dist/' + file), file)
    assert.equal(
      new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])).size,
      (html.match(/ id="/g) || []).length,
    )
  })
}

test('All pages request the current stylesheet through the CDN', () => {
  const hash = createHash('sha256').update(readFileSync('dist/site.css')).digest('hex')
  for (const path of ['', ...Object.keys(languages).map((code) => code + '/')]) {
    assert.ok(text(path + 'index.html').includes('href="/site.css?v=' + hash.slice(0, 12) + '"'))
  }
})

test('All pages and their local module imports use the same script revision', () => {
  const revision = text('index.html').match(/src="\/main\.js\?v=([a-f0-9]{12})"/)[1]
  for (const code of Object.keys(languages))
    assert.ok(text(code + '/index.html').includes('src="/main.js?v=' + revision + '"'))
  for (const script of ['main.js', 'github.mjs']) {
    const imports = [...text(script).matchAll(/from '\.\/([^']+)'/g)]
    assert.ok(imports.length)
    for (const [, path] of imports) {
      assert.ok(path.endsWith('?v=' + revision), path)
      assert.ok(existsSync('dist/' + path.split('?')[0]))
    }
  }
})
