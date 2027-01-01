import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } })
  const errors = []
  page.on('requestfailed', (request) => errors.push(request.url().slice(0, 120)))
  page.on('pageerror', (e) => {
    errors.push(e)
    console.log(e)
  })
  page.on('response', (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url())
  })
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text())
  })
  page.setDefaultTimeout(30000)
  await page.addInitScript(() => {
    Date.now = () => 1
    localStorage.stillwater1 = JSON.stringify({ quality: 'low', seen: { shore: true } })
    let time = 0,
      queue = []
    window.requestAnimationFrame = (fn) => queue.push(fn)
    window.tick = (ms) => {
      time = (time || performance.now()) + ms
      queue.splice(0).forEach((fn) => fn(time))
    }
  })
  if (process.env.OFFLINE)
    await page.route('**/*', (route) =>
      route.request().isNavigationRequest()
        ? route.fulfill({ path: process.env.OFFLINE, contentType: 'text/html' })
        : route.abort(),
    )
  await page.goto(process.env.URL || 'http://localhost:3000', { waitUntil: 'networkidle' })
  const click = async (a) =>
    page
      .locator('[data-action="' + a + '"]')
      .first()
      .evaluate((b) => b.click())
  const text = async () => await page.locator('body').innerText({ timeout: 30000 })
  const snap = async (n) => {
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + n + '.jpg' })
  }
  const tick = (ms) => page.evaluate((ms) => window.tick(ms), ms)
  const key = async (k) => page.keyboard.press(k)
  await snap('home')
  await click('start')
  await snap('brief')
  await click('prepare')
  await snap('map')
  for (const tab of [1, 2, 3, 4]) {
    await click('tab:' + tab)
    await snap('tab' + tab)
    assert.doesNotMatch(await text(), /undefined|\[object Object\]/)
  }
  await click('launch')
  await page.waitForSelector('canvas', { state: 'attached' })
  await tick(0)
  await tick(500)
  console.log(await text())
  await snap('play')
  await page.mouse.move(640, 380)
  await page.mouse.down()
  await tick(720)
  await page.mouse.up()
  await tick(1400)
  assert.match(await text(), /2[\/]3/)
  await click('train')
  await tick(20)
  await page.keyboard.down('c')
  await tick(300)
  await key('Escape')
  await page.keyboard.up('c')
  await tick(10)
  assert.match(await text(), /Cast cancelled/)
  await click('begin')
  await tick(20)
  await key('Escape')
  await tick(6000)
  assert.match(await text(), /Resume/)
  await key('Escape')
  await tick(20)
  await page.keyboard.down('c')
  await tick(750)
  await snap('cast')
  await page.keyboard.up('c')
  await tick(600)
  await snap('air')
  await tick(660)
  await snap('splash')
  for (let i = 0; i < 80 && !(await text()).includes('Set hook'); i++) {
    await key('Space')
    await tick(400)
  }
  console.log(await text())
  await snap('bite')
  await key('f')
  await tick(600)
  await snap('fight')
  for (let i = 0; i < 180; i++) {
    const hud = await text()
    if (hud.includes('Aligned')) break
    if (!/Run ·|Scoop/.test(hud)) await key('Space')
    await tick(hud.includes('Scoop') ? 110 : 400)
  }
  console.log(await text())
  await key('e')
  for (let i = 0; i < 11; i++) await tick(110)
  console.log(await text())
  await snap('net')
  await click('release')
  await tick(2100)
  assert.match(await text(), /Mission complete/)
  await click('retry')
  await page.waitForSelector('canvas', { state: 'attached' })
  await tick(1)
  await tick(361000)
  await tick(1000)
  assert.match(await text(), /Time’s up/)
  assert.deepEqual(errors, [])
  console.log('Win and timeout passed')
} finally {
  await browser.close()
}
