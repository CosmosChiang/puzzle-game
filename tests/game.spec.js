import { test, expect } from '@playwright/test'

const button = (page, name) => page.getByRole('button', { name, exact: true })
const piece = (page, n) => button(page, '拼圖 ' + n)
const slot = (page, n) => button(page, '位置 ' + n)

test('all 90 pieces fit and ten wins are recorded', async ({page}) => {
  const errors = []
  page.on('pageerror', e => errors.push(e))
  page.on('response', r => { if (!r.ok()) errors.push(r.url()) })
  await page.goto('/')
  for(let level = 1; level <= 10; level++) {
    await expect(page.locator('.level')).toContainText('第 ' + level + ' 關')
    await expect(page.locator('.cell button')).toHaveCount(9)
    for (let i = 1; i <= 9; i++) {
      await piece(page, i).click()
      await slot(page, i).click()
      await expect(page.locator('.placed')).toHaveCount(i)
    }
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    if (level < 10) await dialog.getByText('下一關').click()
    else await expect(dialog).toContainText('十關都完成了')
  }
  await button(page,'關閉').click()
  await button(page,'選擇關卡').click()
  await expect(page.locator('.levels .lucide-star')).toHaveCount(10)
  expect(errors).toEqual([])
})

test('drag, incorrect drop, saved progress, reset and sound', async ({page}) => {
  await page.goto('/')
  await button(page, '關閉音效').click()
  await piece(page, 2).dragTo(slot(page, 7))
  await expect(page.locator('.placed')).toHaveCount(0)
  await piece(page, 2).dragTo(slot(page, 2))
  await expect(page.locator('.placed')).toHaveCount(1)
  await page.reload()
  await expect(page.locator('.placed')).toHaveCount(1)
  await expect(button(page,'開啟音效')).toBeVisible()
  await button(page,'重新開始').click()
  await page.getByRole('dialog').getByText('重新開始').click()
  await expect(page.locator('.placed')).toHaveCount(0)
})

test('hint after five seconds matches piece and restarts after placement', async ({page}) => {
  await page.clock.install()
  await page.goto('/')
  await piece(page, 3).click()
  await page.clock.fastForward(4600)
  await expect(page.locator('.wiggle')).toHaveCount(0)
  await page.clock.fastForward(450)
  await expect(piece(page, 3)).toHaveClass(/wiggle/)
  await expect(slot(page, 3)).toHaveClass(/target/)
  await slot(page, 3).click()
  await expect(page.locator('.wiggle')).toHaveCount(0)
  await page.clock.fastForward(5100)
  await expect(page.locator('.wiggle')).toHaveCount(1)
  await expect(page.locator('.placed.target')).toHaveCount(0)
})

test('touch play and level choice', async ({ browser }) => {
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  await page.goto('/')
  await button(page,'選擇關卡').tap()
  await page.getByText('10. 小企鵝').tap()
  await piece(page, 1).tap()
  await slot(page, 1).tap()
  await expect(page.locator('.progress')).toContainText('1 / 9')
  await button(page,'提示').tap()
  await expect(page.locator('.wiggle')).toHaveCount(1)
  await page.close()
})
