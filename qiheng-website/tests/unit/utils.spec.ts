import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DESKTOP_SHOT, shotSize, shotSrc, shotSrcset, type ShotKey } from '@/utils/assets'
import { easeOutCubic, formatCount } from '@/utils/count'
import { splitInlineCode, splitPlaceholder } from '@/utils/text'

describe('formatCount', () => {
  it('加千分位和后缀', () => {
    expect(formatCount(1000, '+')).toBe('1,000+')
    expect(formatCount(97.6)).toBe('98')
  })
})

describe('easeOutCubic', () => {
  it('超出范围时夹在 0 到 1', () => {
    expect(easeOutCubic(-1)).toBe(0)
    expect(easeOutCubic(2)).toBe(1)
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5)
  })
})

describe('splitInlineCode', () => {
  it('反引号内的部分标记为代码', () => {
    expect(splitInlineCode('Set `DB_USERNAME` first')).toEqual([
      { text: 'Set ', code: false },
      { text: 'DB_USERNAME', code: true },
      { text: ' first', code: false },
    ])
  })

  it('没有反引号时原样返回', () => {
    expect(splitInlineCode('plain')).toEqual([{ text: 'plain', code: false }])
  })
})

describe('splitPlaceholder', () => {
  it('按占位拆成前后两段', () => {
    expect(splitPlaceholder('未核销应收 {amount} · 截至 10:32', 'amount')).toEqual(['未核销应收 ', ' · 截至 10:32'])
  })

  it('找不到占位时后段为空', () => {
    expect(splitPlaceholder('无占位', 'amount')).toEqual(['无占位', ''])
  })
})

describe('截图地址', () => {
  it('桌面截图 1440 / 2880 宽，PDA 截图 344 / 688 宽', () => {
    // 地址带部署时的 base，GitHub Pages 上为 /qiheng-erp/
    const base = import.meta.env.BASE_URL
    const revision = new URL(shotSrc('orders'), 'https://example.test').searchParams.get('v')
    expect(shotSrc('orders')).toBe(`${base}images/shots/orders.webp?v=${revision}`)
    expect(shotSrcset('orders')).toBe(`${base}images/shots/orders.webp?v=${revision} 1440w, ${base}images/shots/orders@2x.webp?v=${revision} 2880w`)
    expect(shotSrcset('pda')).toContain(`pda@2x.webp?v=${revision} 688w`)
  })

  it('每个清晰度都带图片内容修订号，避免替换同名截图后继续命中旧缓存', () => {
    const sources = shotSrcset('workbench').split(', ').map((item) => item.split(' ')[0]!)
    const revisions = sources.map((source) => new URL(source, 'https://example.test').searchParams.get('v'))
    expect(revisions[0]).toMatch(/^[a-f0-9]{12}$/)
    expect(revisions[1]).toBe(revisions[0])
  })
})

/** 读 WebP 文件头里的宽高，支持有损（VP8）、无损（VP8L）和扩展（VP8X）三种格式 */
function webpSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(file)
  const chunk = bytes.toString('ascii', 12, 16)
  if (chunk === 'VP8X') {
    return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3) }
  }
  if (chunk === 'VP8 ') {
    return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff }
  }
  if (chunk === 'VP8L') {
    const bits = bytes.readUInt32LE(21)
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
  }
  throw new Error(`${file} 不是可识别的 WebP`)
}

describe('截图文件尺寸', () => {
  // jsdom 环境下 import.meta.url 不是 file: 地址，按 vitest 的项目根目录定位
  const SHOT_DIR = resolve(process.cwd(), 'public/images/shots') + '/'
  const KEYS: ShotKey[] = ['workbench', 'orders', 'detail', 'quotes', 'revaluation', 'pda']

  it.each(KEYS)('%s 的 1 倍、2 倍图与外框比例一致', (key) => {
    const expected = shotSize(key)
    expect(webpSize(`${SHOT_DIR}${key}.webp`)).toEqual(expected)
    expect(webpSize(`${SHOT_DIR}${key}@2x.webp`)).toEqual({ width: expected.width * 2, height: expected.height * 2 })
  })

  it('外框比例取自桌面截图尺寸', () => {
    expect(DESKTOP_SHOT.width / DESKTOP_SHOT.height).toBeCloseTo(1.6)
  })
})
