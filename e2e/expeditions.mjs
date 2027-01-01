import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox'],
})
try {
  const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 760 } })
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
  for (const target of process.env.TARGET ? [process.env.TARGET] : ['perch', 'mahi', 'marlin']) {
    const mode = target === 'perch' ? 'ice' : 'sea'
    const marlin = target === 'marlin'
    const shot = (name) => snap(target + '-' + name)
    await click('grounds')
    await snap('grounds')
    await click('choose:' + mode)
    if (!(await page.evaluate((mode) => JSON.parse(localStorage.stillwater1).seen?.[mode], mode)))
      await page
        .locator('[data-film=exit]')
        .first()
        .evaluate((b) => b.click())
    const button = page.locator('[data-action=depart]')
    assert.ok(await button.isDisabled())
    if (mode === 'ice') {
      await click('waypoint:3')
      assert.ok(await button.isDisabled())
    }
    if (marlin) {
      await page.locator('[data-plan=target]').evaluate((b) => {
        b.value = 'marlin'
        b.dispatchEvent(new Event('change', { bubbles: true }))
      })
      assert.equal(await page.locator('[data-plan=gear]').inputValue(), 'marlin-troll')
      await click('marlinFilm')
      await page
        .locator('[data-film=exit]')
        .first()
        .evaluate((b) => b.click())
      await click('waypoint:3')
    } else await click('waypoint:0')
    if (mode === 'ice')
      for (const id of ['kit', 'adult', 'conditions'])
        await page.locator('[data-plan=' + id + ']').evaluate((b) => b.click())
    assert.ok(await button.isEnabled())
    await shot('plan')
    await click('depart')
    await page.waitForSelector('canvas', { state: 'attached' })
    await tick(1)
    await tick(100)
    console.log(await text())
    await snap(mode)
    if (mode === 'ice') {
      await key('c')
      await tick(500)
      await tick(3300)
      assert.match(await text(), /Lower jig/)
    }
    await key('c')
    for (let i = 0; i < 100; i++) {
      if (i % 5 === 0) await key('j')
      await tick(400)
      if ((await text()).includes('Set hook')) break
    }
    console.log(await text())
    await shot('bite')
    await key('f')
    await tick(600)
    if (marlin) {
      assert.match(await text(), /Jump · ease off/)
      await shot('jump')
      await tick(1450)
      assert.match(await text(), /Tail-walk/)
      await shot('walk')
    }
    for (let i = 0; i < 350; i++) {
      const hud = await text()
      if (hud.includes('Aligned')) break
      const landing = /Signal crew|Guide through/.test(hud)
      if (!landing && !hud.includes('· ease off')) await key('Space')
      await tick(landing ? 110 : 400)
    }
    console.log(await text())
    await shot('land')
    assert.match(await text(), /Aligned/)
    await key('e')
    await tick(110)
    if (marlin) assert.match(await text(), /Release with crew/)
    await click('release')
    if (marlin) {
      await tick(680)
      await shot('release')
    }
    await tick(2200)
    assert.match(await text(), /Expedition complete/)
    await click('journal')
    await click('profile:' + target)
    assert.match(await text(), /Longest/)
    if (marlin) assert.match(await text(), /Bluewater trophy/)
    await click('home')
  }
  assert.deepEqual(errors, [])
  console.log('Expedition wins and journal entries passed')
} finally {
  await browser.close()
}
