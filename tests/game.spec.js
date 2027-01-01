import { test, expect } from '@playwright/test'

const button = (page, name) => page.getByRole('button', { name, exact: true })
const piece = (page, n) => button(page, '拼圖 ' + n)
const slot = (page, n) => button(page, '位置 ' + n)

test('all 450 pieces fit and fifty wins are recorded', async ({page}) => {
  test.skip(!process.env.PUZZLE_PIN, 'Set PUZZLE_PIN for the full fifty-level test')
  test.setTimeout(360000)
  const errors = []
  page.on('pageerror', e => errors.push(e))
  page.on('response', r => { if (!r.ok() && r.status() !== 304) errors.push([r.status(),r.url()]) })
  await page.goto('/')
  for(let level = 1; level <= 50; level++) {
    await expect(page.locator('.level')).toContainText('第 ' + level + ' 關')
    await expect(page.locator('.cell button')).toHaveCount(9)
    for (let i = 1; i <= 9; i++) {
      await piece(page, i).click()
      await slot(page, i).click()
      await expect(page.locator('.placed')).toHaveCount(i)
    }
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    if (level % 2 === 1) {
      await dialog.getByText('下一關').click()
    } else {
      await expect(dialog).toContainText(level === 50 ? '五十關都完成了' : '這一輪完成兩關了')
      if (level === 2) {
        await page.reload()
        await page.keyboard.press('Escape')
        await page.mouse.click(4,4)
        await expect(dialog).toBeVisible()
        await expect(page.locator('main')).toHaveAttribute('inert','')
        await page.getByLabel('家長密碼').fill('000000')
        await button(page,'繼續玩').click()
        await expect(page.getByRole('alert')).toContainText('密碼不正確')
        await page.screenshot({path: test.info().outputPath('limit.png')})
      }
      await page.getByLabel('家長密碼').fill(process.env.PUZZLE_PIN)
      await button(page,'繼續玩').click()
      await expect(dialog).toBeHidden()
    }
  }
  await expect(page.locator('.level')).toContainText('第 1 關')
  await button(page,'選擇關卡').click()
  for (const range of ['1–10','11–20','21–30','31–40','41–50']) {
    await button(page,range).click()
    await expect(page.locator('.levels .lucide-star')).toHaveCount(10)
  }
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
  await button(page,'41–50').tap()
  await expect(page.getByText('50. 蝸牛')).toBeInViewport()
  await page.screenshot({path:test.info().outputPath('mobile-levels.png')})
  await page.getByText('50. 蝸牛').tap()
  await expect(page.locator('.level')).toContainText('第 50 關')
  await piece(page, 1).tap()
  await slot(page, 1).tap()
  await expect(page.locator('.progress')).toContainText('1 / 9')
  await button(page,'提示').tap()
  await expect(page.locator('.wiggle')).toHaveCount(1)
  await page.screenshot({path: test.info().outputPath('touch-hint.png')})
  await page.close()
})

test('each level plays a different loop and sound controls are independent', async ({ page }) => {
  test.setTimeout(150000)
  await page.addInitScript(() => {
    window.loops = []
    window.effects = 0
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) {
        const samples = this.buffer.getChannelData(0)
        window.loops.push(samples.slice(5000,5010).join(','))
      } else window.effects++
      return start.apply(this, args)
    }
  })
  await page.goto('/')
  await button(page,'提示').click()
  await expect(page.locator('.target .halo')).toBeVisible()
  await page.screenshot({path:test.info().outputPath('hint.png')})
  await expect(page.locator('.wiggle .halo')).toBeVisible()
  await expect.poll(() => page.evaluate(() => window.effects)).toBeGreaterThan(0)
  for (let level = 1; level <= 50; level++) {
    await expect.poll(() => page.evaluate(() => new Set(window.loops).size)).toBe(level)
    if (level !== 50) await button(page,'下一關').click()
  }
  await button(page,'關閉音樂').click()
  await page.reload()
  await button(page,'提示').click()
  await expect.poll(() => page.evaluate(() => window.effects)).toBe(1)
  expect(await page.evaluate(() => window.loops.length)).toBe(0)
  await button(page,'關閉音效').click()
  await button(page,'開啟音樂').click()
  await button(page,'提示').click()
  await expect.poll(() => page.evaluate(() => window.loops.length)).toBe(1)
  expect(await page.evaluate(() => window.effects)).toBe(1)
})

test('replaying the same puzzle counts and the limit applies in other tabs', async ({ page, context }) => {
  await page.goto('/')
  const other = await context.newPage()
  await other.goto('/')
  for (let game = 0; game < 2; game++) {
    for (let n=1; n<=9; n++) {
      await piece(page,n).click()
      await slot(page,n).click()
    }
    if (!game) {
      await button(page,'再玩一次').click()
      await page.reload()
    }
  }
  for (const tab of [other,page]) {
    await expect(tab.getByRole('dialog')).toContainText('兩關')
    await expect(tab.locator('header')).toHaveAttribute('inert','')
    await expect(tab.locator('main')).toHaveAttribute('inert','')
  }
})

test('old ten-level saves keep stars, unfinished pieces, settings and the round count', async ({page}) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('animal-puzzle-v1')) return
    localStorage.setItem('animal-puzzle-v1', JSON.stringify({
      level:9, sound:false, music:false,
      records:Array.from({length:10}, (_,i) => i === 9
        ? {placed:[2,5], won:false}
        : {placed:[0,1,2,3,4,5,6,7,8], won:true})
    }))
    localStorage.setItem('animal-puzzle-round','1')
  })
  await page.goto('/')
  await expect(page.locator('.placed')).toHaveCount(2)
  await expect(button(page,'開啟音樂')).toBeVisible()
  await expect(button(page,'開啟音效')).toBeVisible()
  await button(page,'選擇關卡').click()
  await expect(page.locator('.levels .lucide-star')).toHaveCount(9)
  await expect(page.locator('.levels button')).toHaveCount(10)
  await page.screenshot({path:test.info().outputPath('desktop-levels.png')})
  await button(page,'關閉').click()
  await button(page,'下一關').click()
  await expect(page.locator('.level')).toContainText('小狐狸')
  await expect(page.locator('.placed')).toHaveCount(0)
  await piece(page,1).click()
  await slot(page,1).click()
  await page.reload()
  await expect(page.locator('.placed')).toHaveCount(1)
  await button(page,'上一關').click()
  await expect(page.locator('.placed')).toHaveCount(2)
  for (const n of [1,2,4,5,7,8,9]) {
    await piece(page,n).click()
    await slot(page,n).click()
  }
  await expect(page.getByRole('dialog')).toContainText('這一輪完成兩關了')
})

test('the level picker fits narrow phones and reaches the final puzzle', async ({page}) => {
  await page.goto('/')
  await button(page, '選擇關卡').click()
  for (const width of [375, 360, 320]) {
    await page.setViewportSize({width, height:640})
    const overflow = await page.locator('.picker').evaluate(el => el.scrollWidth - el.clientWidth)
    expect(overflow, 'width ' + width).toBeLessThanOrEqual(1)
  }
  await button(page,'41–50').click()
  await page.getByText('50. 蝸牛').click()
  await expect(page.locator('.level')).toContainText('蝸牛')
  await button(page, '下一關').click()
  await expect(page.locator('.level')).toContainText('小獅子')
  await button(page, '上一關').click()
  await expect(page.locator('.level')).toContainText('蝸牛')
})

test('twenty-level saves continue into the new levels, with the selector following progress', async ({page}) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('animal-puzzle-v1')) return
    localStorage.setItem('animal-puzzle-v1', JSON.stringify({
      level:19, sound:false, music:false,
      records:Array.from({length:20}, () => ({placed:[0,1,2,3,4,5,6,7,8],won:true}))
    }))
  })
  await page.goto('/')
  await expect(page.getByRole('dialog')).toContainText('好棒！拼好了！')
  await page.getByRole('dialog').getByText('下一關').click()
  await expect(page.locator('.level')).toContainText('無尾熊')
  await button(page,'選擇關卡').click()
  await expect(button(page,'21–30')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.levels .lucide-star')).toHaveCount(0)
  await button(page,'11–20').click()
  await expect(page.locator('.levels .lucide-star')).toHaveCount(10)
  await button(page,'31–40').click()
  await page.getByText('34. 小章魚').click()
  await piece(page,2).click()
  await slot(page,2).click()
  await page.reload()
  await expect(page.locator('.placed')).toHaveCount(1)
  await button(page,'選擇關卡').click()
  await expect(button(page,'31–40')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.levels .active')).toContainText('小章魚')
  await page.screenshot({path:test.info().outputPath('ocean.png')})
})

test('all five pages load and all animal sheets decode', async ({page}) => {
  await page.goto('/')
  await button(page,'選擇關卡').click()
  const pictures = new Set()
  for (const range of ['1–10','11–20','21–30','31–40','41–50']) {
    await button(page,range).click()
    const tiles = await page.locator('.thumb').evaluateAll(async elements => Promise.all(elements.map(async tile => {
      const {backgroundImage,backgroundPosition} = getComputedStyle(tile)
      const image = new Image()
      image.src = backgroundImage.slice(5,-2)
      await image.decode()
      if (image.width !== image.height || image.width < 1000) throw Error('Unexpected image dimensions')
      return backgroundImage + backgroundPosition
    })))
    tiles.forEach(id => pictures.add(id))
    await page.screenshot({path:test.info().outputPath('page-' + range + '.png')})
  }
  expect(pictures.size).toBe(50)
})
