import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { languages, translations, seo, featureList } from './locales.mjs'
import { version, repository, installers, release } from './platform.mjs'

const origin = 'https://' + readFileSync('CNAME', 'utf8').trim()
const address = readFileSync('assets/gram-qr.svg', 'utf8').match(
  /<title>([A-Za-z0-9_-]{48})<\/title>/,
)[1]
const cssVersion = createHash('sha256').update(readFileSync('site.css')).digest('hex').slice(0, 12)
const modules = [
  'main.js',
  'catalog.js',
  'platform.mjs',
  'preview.js',
  'locales.mjs',
  'support.js',
  'github.mjs',
]
const jsVersion = createHash('sha256')
  .update(modules.map((name) => readFileSync(name, 'utf8')).join('\0'))
  .digest('hex')
  .slice(0, 12)
const template = readFileSync('template.html', 'utf8')
  .replace('href="site.css"', 'href="site.css?v=' + cssVersion + '"')
  .replace('src="main.js"', 'src="main.js?v=' + jsVersion + '"')
const locales = Object.keys(languages)
const urlFor = (lang) => origin + '/' + (lang ? lang + '/' : '')
const alternates = [...locales.map((code) => [code, urlFor(code)]), ['x-default', urlFor()]]
const picture = (lang) => origin + '/share/' + lang + '.jpg'
const addressText =
  '<span>' + address.slice(0, 24) + '</span><span>' + address.slice(24) + '</span>'
const output = process.argv.includes('--local') ? '.' : 'dist'
const flag = (region) => String.fromCodePoint(...[...region].map((c) => c.charCodeAt(0) + 127397))
const sprite = readFileSync('assets/icons/ui.svg', 'utf8')
const glyphs = new Map(
  [...sprite.matchAll(/<symbol id="(\w+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)].map(
    ([, id, box, path]) => [id, { box, path }],
  ),
)
function icon(id) {
  if (!glyphs.has(id)) throw new Error('Unknown icon ' + id)
  if (id === 'X' || id === 'ArrowUp' || id === 'ChartBar') {
    const { box, path } = glyphs.get(id)
    return '<svg class="ic" aria-hidden="true" viewBox="' + box + '">' + path + '</svg>'
  }
  return (
    '<svg class="ic" aria-hidden="true"><use href="/assets/icons/ui.svg#' + id + '"></use></svg>'
  )
}
function page(lang, t, root = false) {
  const dir = ['ar', 'ur'].includes(lang) ? 'rtl' : 'ltr'
  const url = urlFor(root ? null : lang)
  const [locale, topic, description] = seo[lang]
  const title = 'TinyVoice — ' + topic
  const alt = 'TinyVoice — ' + t.title + (lang === 'zh' ? '' : ' ') + t.accent
  const image = picture(lang)
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'TinyVoice',
    url,
    description,
    inLanguage: locales,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: ['macOS (Apple silicon)', 'Windows x64', 'Linux x64'],
    author: { '@type': 'Person', name: 'Ivan Kabanov', url: 'https://github.com/itskabanov' },
    softwareVersion: version,
    license: repository + '/blob/main/LICENSE',
    downloadUrl: repository + '/releases/latest',
    image,
    featureList: featureList(t),
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
  }
  const meta = [
    ...alternates.map(
      ([language, href]) =>
        '<link rel="alternate" hreflang="' + language + '" href="' + href + '">',
    ),
    '<link rel="canonical" href="' + url + '">',
    '<meta name="robots" content="index,follow,max-image-preview:large">',
    '<meta name="author" content="Ivan Kabanov">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:site_name" content="TinyVoice">',
    '<meta property="og:locale" content="' + locale + '">',
    ...locales
      .filter((l) => l !== lang)
      .map((l) => '<meta property="og:locale:alternate" content="' + seo[l][0] + '">'),
    '<meta property="og:image:type" content="image/jpeg">',
    '<meta property="og:image:width" content="1440">',
    '<meta property="og:image:height" content="756">',
    '<meta property="og:image:alt" content="' + alt + '">',
    '<meta name="twitter:image" content="' + image + '">',
    '<meta name="twitter:image:alt" content="' + alt + '">',
    '<meta name="twitter:title" content="' + title + '">',
    '<meta name="twitter:description" content="' + description + '">',
    '<script type="application/ld+json">' + JSON.stringify(schema) + '</script>',
  ].join('\n  ')
  const menu = locales
    .map((code) => {
      const [name, region] = languages[code]
      return (
        '<button type="button" class="locale" lang="' +
        code +
        '"><span class="flag">' +
        flag(region) +
        '</span><bdi>' +
        name +
        '</bdi>' +
        icon('Check') +
        '</button>'
      )
    })
    .join('')
  const links = installers
    .map(
      (pkg) =>
        '<a href="' +
        pkg.href +
        '">' +
        icon(pkg.icon) +
        '<bdi>' +
        pkg.system +
        '</bdi><small dir="ltr">' +
        pkg.cpu +
        '</small><em>' +
        pkg.type +
        '</em>' +
        icon('DownloadSimple') +
        (pkg.type === 'ZIP'
          ? '<span class="package-detail" data-t="portable">' + t.portable + '</span>'
          : '') +
        '</a>',
    )
    .join('')
  let html = template
    .replace('<html lang="en"', '<html lang="' + lang + '" dir="' + dir + '"')
    .replaceAll('TinyVoice — Voice typing in any app', title)
    .replaceAll('WALLET_ADDRESS', addressText)
    .replace('RELEASE_URL', release)
    .replace('RELEASE_VERSION', version)
    .replace(
      /(name="description"|property="og:description") content="[^"]+"/g,
      '$1 content="' + description + '"',
    )
    .replace('content="share.jpg"', 'content="' + image + '"')
    .replace(/(href|src)="(assets\/|site\.css|main\.js)/g, '$1="/$2')
    .replace('</head>', meta + '\n</head>')
    .replace(/@([A-Z]\w*)@/g, (_, name) => icon(name))
    .replace(/data-t="(\w+)"><\//g, (_, key) => 'data-t="' + key + '">' + t[key] + '</')
    .replace(
      /data-label="(\w+)"/g,
      (_, key) => 'aria-label="' + t[key] + '" data-label="' + key + '"',
    )
    .replace('id="locales" hidden></div>', 'id="locales" hidden>' + menu + '</div>')
    .replace(
      'id="packages" class="popup" hidden></div>',
      'id="packages" class="popup" hidden>' + links + '</div>',
    )
    .replace(
      /<div id="all-downloads">[\s\S]*?<\/div>/,
      '<div id="all-downloads">' + links + '</div>',
    )
    .replace('id="active-language">EN', 'id="active-language">' + lang.toUpperCase())
    .replace(
      'class="flag"></span><span id="speech-language"></span>',
      'class="flag">' +
        flag(languages[lang][1]) +
        '</span><span id="speech-language">' +
        languages[lang][0] +
        '</span>',
    )
  if (/@[A-Za-z]+@|WALLET_ADDRESS|>undefined</.test(html))
    throw new Error('Unresolved template value')
  return html
}
if (output !== '.') {
  mkdirSync(output, { recursive: true })
  cpSync('verification', output, { recursive: true })
  const key = readFileSync('indexnow.txt', 'utf8').trim()
  if (!/^[a-f0-9]{32}$/.test(key)) throw new Error('Invalid IndexNow key')
  writeFileSync(output + '/' + key + '.txt', key)
  for (const name of modules) {
    const source = readFileSync(name, 'utf8')
    writeFileSync(
      output + '/' + name,
      source.replace(/(from '\.\/\w+\.m?js)'/g, '$1?v=' + jsVersion + "'"),
    )
  }
  for (const file of ['assets', 'site.css', 'share', 'CNAME'])
    cpSync(file, output + '/' + file, { recursive: true })
}
writeFileSync(output + '/index.html', page('en', translations.en, true))
const nodes = []
for (const lang of locales) {
  const dir = output + '/' + lang
  mkdirSync(dir, { recursive: true })
  writeFileSync(dir + '/index.html', page(lang, translations[lang]))
  nodes.push(
    '<url><loc>' +
      urlFor(lang) +
      '</loc><image:image><image:loc>' +
      picture(lang) +
      '</image:loc></image:image></url>',
  )
}
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  '<url><loc>' + urlFor() + '</loc></url>',
  ...nodes,
  '</urlset>',
]
writeFileSync(output + '/sitemap.xml', xml.join('\n') + '\n')
writeFileSync(
  output + '/robots.txt',
  'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n',
)
