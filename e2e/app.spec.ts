import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const BRANDS = ['#FFD600', '#1F5FE0', '#E5484D', '#FFFFFF', '#000000', '#7A7A7A', '#00C2A8', '#F4F5F7', '#14161A']
const field = (page: Page) => page.getByLabel('Color de marca')
const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)

let errors: string[]
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
})
test.afterEach(() => expect(errors).toEqual([]))

test('sin violaciones de axe con marcas extremas', async ({ page }) => {
  for (const brand of BRANDS) {
    await field(page).fill(brand)
    await expect(page.getByRole('row', { name: /Texto del botón/ })).toBeVisible()
    expect(await violations(page), brand).toEqual([])
  }
})

test('control negativo: axe detecta un texto sin contraste', async ({ page }) => {
  await page.locator('h1').evaluate((el) => ((el as HTMLElement).style.color = '#C9A800'))
  expect((await violations(page)).join()).toContain('color-contrast')
})

test('un color mal escrito avisa y conserva el último resultado', async ({ page }) => {
  await field(page).fill('#1F5FE0')
  for (const bad of ['#FFD60', 'amarillo']) {
    await field(page).fill(bad)
    await field(page).press('Enter')
    await expect(page.locator('#hex-error')).toContainText('#FFD600')
    await expect(field(page)).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByText('Texto y enlaces: #1F5FE0 pasa a #4282FF')).toBeVisible()
  }
  await field(page).fill('fd0')
  await field(page).press('Enter')
  await expect(field(page)).toHaveValue('#FFDD00')
  await expect(page.locator('#hex-error')).toBeEmpty()
})

test('se usa entera con teclado', async ({ page }) => {
  const reached: string[] = []
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab')
    reached.push(await page.evaluate(() => {
      const el = document.activeElement as HTMLElement
      if (el === document.body) return 'fuera|body|true'
      const ring = getComputedStyle(el).outlineStyle !== 'none'
      return `${el.getAttribute('aria-label') ?? el.textContent?.trim() ?? ''}|${el.id}|${ring}`
    }))
  }
  const all = reached.join('\n')
  for (const expected of ['hex', 'Azul', 'mail-light', 'mail-dark', 'Copiar CSS', 'Descargar claro', 'Descargar oscuro', 'Variables CSS']) expect(all).toContain(expected)
  expect(reached.filter((r) => r.endsWith('|false'))).toEqual([])
  await page.getByRole('button', { name: 'Rojo' }).focus()
  await page.keyboard.press('Enter')
  await expect(field(page)).toHaveValue('#E5484D')
})

test('a 320 px no hay desplazamiento horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  for (const brand of BRANDS) {
    await field(page).fill(brand)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), brand).toBeLessThanOrEqual(320)
  }
})

test('copia el CSS y descarga los dos JSON', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('button', { name: 'Copiar CSS' }).click()
  await expect(page.getByRole('status')).toHaveText('CSS de #FFD600 copiado.')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('--marca-texto: #856F00;')
  for (const [button, file, hex] of [['Descargar claro', 'claro.tokens.json', '#856f00'], ['Descargar oscuro', 'oscuro.tokens.json', '#ffd600']]) {
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: button }).click()])
    expect(download.suggestedFilename()).toBe(file)
    expect(JSON.parse(await readFile((await download.path())!, 'utf8'))['marca-texto'].$value.hex).toBe(hex)
  }
})
