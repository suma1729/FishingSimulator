import { chromium } from 'playwright'
import { films, shotLength } from '../src/film-script.js'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(
    process.env.OFFLINE
      ? pathToFileURL(process.env.OFFLINE).href
      : process.env.URL || 'http://localhost:3000',
  )
  const control = (id) => page.locator(`[data-film="${id}"]`).first()
  await page.locator('[data-action="library"]').click()
  await control(0).click()
  await page.keyboard.press('Space')
  assert.equal(await control('play').textContent(), 'Play')
  const observed = await page.evaluate(
    ({ films, shotLength }) => {
      const control = (id) => document.querySelector(`[data-film="${id}"]`)
      const click = (id) => control(id).click()
      const captions = []
      for (const [index, film] of films.entries()) {
        if (index) {
          click(index)
          click('play')
        }
        const range = document.querySelector('.film-seek input')
        for (let i = 0; i <= film.shots.length; i++) {
          range.value = i * shotLength + shotLength / 2
          range.dispatchEvent(new Event('input'))
          if (i < film.shots.length)
            captions.push(document.querySelector('.film-subs').textContent)
        }
        if (control('play').textContent !== 'Replay')
          throw Error('Missing replay')
        click('play')
        if (control('play').textContent !== 'Pause')
          throw Error('Replay failed')
        click('cc')
        if (control('cc').getAttribute('aria-pressed') !== 'false')
          throw Error('Captions did not toggle')
        click('cc')
        click('notes')
        if (!document.querySelector('dialog[open] a'))
          throw Error('Missing sources')
        document.querySelector('dialog button').click()
        click('exit')
      }
      return captions
    },
    { films, shotLength },
  )
  assert.deepEqual(
    observed,
    films.flatMap((f) => f.shots.map((c) => c[2])),
  )
  await control('exit').click()
  await page.locator('[data-action="start"]').click()
  assert.equal(await control('exit').textContent(), 'Skip film')
  await control('exit').click()
  await page.locator('.film-player').waitFor({ state: 'detached' })
  assert.deepEqual(errors, [])
  console.log(
    films.length + ' films and ' + observed.length + ' captions passed',
  )
} finally {
  await browser.close()
}
