/// <reference types="node" />
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { HOW_TO_STEPS, TOP_COPY } from './content'
import { findScreenshot } from './screenshots'

// スクリーンショットのディレクトリと最大バイト数の定義
const SCREENSHOT_DIR = resolve(process.cwd(), 'src/assets/images/screenshots')
const MAX_BYTES = 150 * 1024

/** WebP のヘッダーから、画像の大きさを読む(lossy・lossless・extended に対応) */
function readWebpSize(buffer: Buffer): { width: number; height: number } {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('WebP のファイルではありません')
  }
  const format = buffer.toString('ascii', 12, 16)
  if (format === 'VP8 ') {
    return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff }
  }
  if (format === 'VP8L') {
    const bits = buffer.readUInt32LE(21)
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
  }
  if (format === 'VP8X') {
    return { width: buffer.readUIntLE(24, 3) + 1, height: buffer.readUIntLE(27, 3) + 1 }
  }
  throw new Error(`未対応の WebP の形式です: ${format}`)
}

const screenshotFiles = HOW_TO_STEPS.map((step): [string, string] => [
  step.id,
  step.screenshot.file,
])

describe('HOW_TO_STEPS', () => {
  it('3つのステップで、順番は カード作成 → お買い物 → カート・決済', () => {
    expect(HOW_TO_STEPS.map((step) => step.text)).toEqual([
      '名前を入力してカードを作成してください。',
      'お買い物ページで、欲しい商品を選んでカートに追加してください。',
      'カート画面で内容を確認して決済して、物欲を解放してください。',
    ])
  })

  it('スクリーンショットのファイル名が、決めたとおり', () => {
    expect(HOW_TO_STEPS.map((step) => step.screenshot.file)).toEqual([
      'how-to-1-create-card.webp',
      'how-to-2-add-to-cart.webp',
      'how-to-3-checkout.webp',
    ])
  })

  it('id・ファイル名が、重ならない', () => {
    expect(new Set(HOW_TO_STEPS.map((step) => step.id)).size).toBe(3)
    expect(new Set(HOW_TO_STEPS.map((step) => step.screenshot.file)).size).toBe(3)
  })

  it('代替テキストは、説明文とは別の、画面の見た目の説明になっている', () => {
    for (const step of HOW_TO_STEPS) {
      expect(step.screenshot.alt).not.toBe(step.text)
      expect(step.screenshot.alt.length).toBeGreaterThan(step.text.length / 2)
    }
  })

  it('仮画像の枠に出す名前が、空ではない', () => {
    for (const step of HOW_TO_STEPS) {
      expect(step.screenshot.placeholder).not.toBe('')
    }
  })
})

describe('TOP_COPY', () => {
  it('見出しは、アプリ名', () => {
    expect(TOP_COPY.heading).toBe('COW MODE')
  })

  it('架空のカードで、実際の決済は行われないことを、明記している', () => {
    expect(TOP_COPY.fictionalNotice).toContain('架空のカードです')
    expect(TOP_COPY.fictionalNotice).toContain('実際の決済は行われません')
  })
})

describe('使い方のスクリーンショット(仮画像の消し忘れ・差し替え忘れを防ぐ)', () => {
  it.each(screenshotFiles)('%s:画像が置いてあり、仮画像のままではない', (_id, file) => {
    expect(
      findScreenshot(file),
      `${file} が src/assets/images/screenshots/ にありません`,
    ).toBeDefined()
  })

  it('フォルダには、使い方の3枚だけがある(余分なファイルや古い画像がない)', () => {
    const files = readdirSync(SCREENSHOT_DIR)
      .filter((name) => !name.startsWith('.'))
      .sort()
    expect(files).toEqual(screenshotFiles.map(([, file]) => file).sort())
  })

  it.each(screenshotFiles)('%s:1200×900 の WebP で、150KB 以下', (_id, file) => {
    const path = resolve(SCREENSHOT_DIR, file)
    expect(statSync(path).size).toBeLessThanOrEqual(MAX_BYTES)
    expect(readWebpSize(readFileSync(path))).toEqual({ width: 1200, height: 900 })
  })

  it('代替テキストに、仮画像であることを示す言葉が残っていない', () => {
    for (const step of HOW_TO_STEPS) {
      expect(step.screenshot.alt).not.toContain('仮')
    }
  })
})
