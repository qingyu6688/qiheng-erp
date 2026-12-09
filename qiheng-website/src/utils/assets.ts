/** public/ 下的静态资源地址，自动带上部署时的 base（GitHub Pages 为 /qiheng-erp/） */
export function withBase(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}

export type ShotKey = 'workbench' | 'orders' | 'detail' | 'quotes' | 'revaluation' | 'pda'

/**
 * 截图的 1 倍像素尺寸。外框按这个比例显示，比例不一致时 object-fit 会裁掉截图上下边，
 * 管理端的品牌区和顶栏就会被切掉。换截图时先改这里，单元测试会核对图片文件的实际尺寸。
 */
export const DESKTOP_SHOT = { width: 1440, height: 900 } as const
export const PHONE_SHOT = { width: 344, height: 704 } as const

export function shotSize(key: ShotKey): { width: number; height: number } {
  return key === 'pda' ? PHONE_SHOT : DESKTOP_SHOT
}

/** 界面截图的 1 倍图地址 */
export function shotSrc(key: ShotKey): string {
  return `${withBase(`images/shots/${key}.webp`)}?v=${import.meta.env.VITE_SCREENSHOT_REVISION}`
}

/** 截图的 srcset：1 倍、2 倍两档，宽度分别为 1440 和 2880（PDA 为 344 和 688） */
export function shotSrcset(key: ShotKey): string {
  const { width } = shotSize(key)
  return `${shotSrc(key)} ${width}w, ${withBase(`images/shots/${key}@2x.webp`)}?v=${import.meta.env.VITE_SCREENSHOT_REVISION} ${width * 2}w`
}
