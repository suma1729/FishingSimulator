import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { MISSIONS, SPOTS, MAPS } from '../src/catalog.js'
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => (localStorage.stillwater1 ??= JSON.stringify({ seen: { shore: true } })))
  await page.goto(process.env.URL || 'http://localhost:3000')
  const click = (a) =>
    page
      .locator('[data-action="' + a + '"]')
      .first()
      .click()
  const field = (k) => page.locator('[data-field="' + k + '"]')
  const launch = page.locator('[data-action="launch"]')
  await click('settings')
  await click('bind:cast')
  await page.keyboard.press('v')
  await click('pref:reduced')
  await page.reload()
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.stillwater1).keys.cast), 'KeyV')
  for (const [index, m] of MISSIONS.entries()) {
    await click('missions')
    await click('mission:' + index)
    await click('prepare')
    const ids = MAPS[m.mapId].spotIds
    await click('layer:Habitat')
    for (const i of [1, 2, 0]) {
      await click('spot:' + i)
      assert.equal(await page.locator('h3').innerText(), SPOTS[ids[i]].name)
    }
    await click('tab:1')
    await click('item:3')
    const name = await page.locator('h3').innerText()
    await click('tab:2')
    await click('tab:1')
    assert.equal(await page.locator('h3').innerText(), name)
    await click('tab:4')
    assert.equal(await field('spotId').inputValue(), ids[0])
    await click('reset')
    assert.ok(await launch.isEnabled())
    if (index === 0) {
      await field('leaderId').selectOption('none')
      assert.ok(await launch.isDisabled())
      await field('leaderId').selectOption('wire')
      assert.ok(await launch.isEnabled())
    }
    await click('home')
  }
  assert.deepEqual(errors, [])
  console.log('Eight mission setup flows and preference persistence passed')
} finally {
  await browser.close()
}
