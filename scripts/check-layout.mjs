#!/usr/bin/env node
/** Layout guard — fails if any page is wider than the phone screen.
 *
 *  Why this exists: four separate bugs came from one shape. A data-driven string
 *  inside a `white-space: nowrap` element made a page wider than the viewport;
 *  Android then EXPANDS THE LAYOUT VIEWPORT to fit it, and every
 *  `position: fixed` overlay centres in that wider box and hangs off the right
 *  edge. The CSS looked fine, the component was unchanged — only the length of
 *  the string varied.
 *
 *  The decisive signal is innerWidth > device width, NOT scrollWidth: on a phone
 *  the browser adapts the viewport, so scrollWidth == innerWidth even when the
 *  page is too wide. Measuring scrollWidth alone reports "fine" while the phone
 *  is broken, which is how this bug survived three rounds of checking.
 *
 *  Needs puppeteer-core and a Chromium binary. If either is missing it SKIPS and
 *  says so — a skip means nothing was verified.
 *
 *    npm run check:layout            # after npm run build
 *    CHROME_PATH=/path/to/chrome npm run check:layout
 */

import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const dist = join(root, 'dist')
const VIEWPORT = 390

function findChrome() {
  return [
    process.env.CHROME_PATH,
    '/usr/local/bin/chromium',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/usr/local/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ]
    .filter(Boolean)
    .find((p) => existsSync(p)) ?? null
}

async function main() {
  if (!existsSync(join(dist, 'index.html'))) {
    console.error('check:layout — dist/ is missing. Run `npm run build` first.')
    process.exit(1)
  }
  let puppeteer
  try {
    puppeteer = (await import('puppeteer-core')).default
  } catch {
    console.log('check:layout — SKIPPED: puppeteer-core not installed. Nothing was verified.')
    process.exit(0)
  }
  const executablePath = findChrome()
  if (!executablePath) {
    console.log('check:layout — SKIPPED: no Chromium found (set CHROME_PATH). Nothing was verified.')
    process.exit(0)
  }

  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' }
  const server = createServer(async (req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0])
    if (p === '/' || !extname(p)) p = '/index.html'
    try {
      const body = await readFile(join(dist, p))
      res.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' })
      res.end(body)
    } catch {
      res.writeHead(404).end('not found')
    }
  })
  await new Promise((r) => server.listen(0, r))
  const base = `http://127.0.0.1:${server.address().port}`

  const index = JSON.parse(await readFile(join(root, 'src/data/registry-index.json'), 'utf8'))
  const routes = [
    '/',
    '/ranked',
    '/companies',
    '/coverage',
    '/search?q=india',
    ...index.industries.map((i) => `/industry/${i.slug}`),
  ]

  const browser = await puppeteer.launch({ executablePath, headless: 'shell', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
  const page = await browser.newPage()
  await page.setViewport({ width: VIEWPORT, height: 844, hasTouch: true, isMobile: true })

  const failures = []
  for (const route of routes) {
    await page.goto(`${base}/#${route}`, { waitUntil: 'networkidle0' })
    await new Promise((r) => setTimeout(r, 250))
    const out = await page.evaluate((device) => {
      const vw = window.innerWidth
      const sw = document.documentElement.scrollWidth
      const unclipped = (el) => {
        let p = el.parentElement
        while (p) {
          const ox = getComputedStyle(p).overflowX
          if (ox === 'auto' || ox === 'hidden' || ox === 'scroll' || ox === 'clip') return false
          p = p.parentElement
        }
        return true
      }
      const wide = [...document.querySelectorAll('body *')]
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ el, r }) => r.width > device + 1 && unclipped(el))
        .sort((a, b) => b.r.width - a.r.width)[0]
      const culprit = wide
        ? wide.el.tagName.toLowerCase() +
          (typeof wide.el.className === 'string' && wide.el.className ? '.' + wide.el.className.trim().split(/\s+/)[0] : '') +
          ` (${Math.round(wide.r.width)}px, nowrap: ${getComputedStyle(wide.el).whiteSpace === 'nowrap'})`
        : null
      return { vw, sw, expanded: vw > device + 1, culprit }
    }, VIEWPORT)
    if (out.expanded || out.sw > out.vw + 1) failures.push({ route, ...out })
  }

  await browser.close()
  server.close()

  if (failures.length) {
    console.error(`check:layout — FAIL: ${failures.length} of ${routes.length} pages overflow ${VIEWPORT}px\n`)
    for (const f of failures.slice(0, 12)) {
      console.error(`  ${f.route}`)
      console.error(
        f.expanded
          ? `    layout viewport expanded to ${f.vw}px on a ${VIEWPORT}px device${f.culprit ? ` — widest: ${f.culprit}` : ''}`
          : `    scrollWidth ${f.sw} vs viewport ${f.vw}${f.culprit ? ` — widest: ${f.culprit}` : ''}`,
      )
    }
    if (failures.length > 12) console.error(`  ...and ${failures.length - 12} more`)
    console.error('\nA page wider than the screen widens the layout viewport on Android and pushes')
    console.error('every fixed-position popup off the edge. Let the element wrap or clip it.')
    process.exit(1)
  }

  console.log(`check:layout — OK: ${routes.length} pages at ${VIEWPORT}px, layout viewport intact`)
}

main().catch((err) => {
  console.error('check:layout — error:', err.message)
  process.exit(1)
})
