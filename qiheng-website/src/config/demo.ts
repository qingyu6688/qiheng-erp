export interface DemoConfig {
  /** 演示系统地址，未配置时为 null，全站“在线演示”显示“筹备中” */
  url: string | null
  tenant: string | null
  note: string | null
}

export interface DemoEnv {
  VITE_DEMO_URL?: string
  VITE_DEMO_TENANT?: string
  VITE_DEMO_NOTE?: string
}

/**
 * 读取构建时注入的演示配置。地址格式不对或不是 https 时直接抛错，让构建失败，
 * 避免把错误地址发布到官网上。
 */
export function parseDemoConfig(env: DemoEnv): DemoConfig {
  const raw = (env.VITE_DEMO_URL ?? '').trim()
  let url: string | null = null
  if (raw) {
    const parsed = new URL(raw)
    if (parsed.protocol !== 'https:') {
      throw new Error('VITE_DEMO_URL 必须使用 https')
    }
    url = parsed.toString()
  }
  return {
    url,
    tenant: env.VITE_DEMO_TENANT?.trim() || null,
    note: env.VITE_DEMO_NOTE?.trim() || null,
  }
}

/**
 * 官网可以直达的演示页面，对应只读演示的 hash 路由。
 * 只接受这里列出的 key，避免 /demo?to= 被拼成任意跳转地址。
 */
export const DEMO_PAGES = {
  quotes: '/sales-quotes',
  revaluation: '/cost-revaluations',
  ai: '/ai/answers',
} as const

export type DemoPageKey = keyof typeof DEMO_PAGES

export function isDemoPageKey(value: unknown): value is DemoPageKey {
  return typeof value === 'string' && Object.hasOwn(DEMO_PAGES, value)
}

/** 跳转时带上来源参数，演示系统可据此统计来访，官网本身不做统计；指定 page 时直接打开对应页面 */
export function demoTarget(url: string, page?: DemoPageKey): string {
  const target = new URL(url)
  target.searchParams.set('from', 'website')
  if (page) {
    target.hash = DEMO_PAGES[page]
  }
  return target.toString()
}

export const demoConfig: DemoConfig = parseDemoConfig(import.meta.env as DemoEnv)
