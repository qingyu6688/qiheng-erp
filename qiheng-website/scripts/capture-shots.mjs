/**
 * 重新截取官网用的管理端界面截图。
 *
 * 用法（在 qiheng-website 目录）：
 *   node scripts/capture-shots.mjs            # 截全部桌面截图
 *   node scripts/capture-shots.mjs orders     # 只截指定的几张
 *
 * 做法：用 erp-web 自己的 Vite 配置启动管理端，入口换成“管理端 + 只读演示数据适配器”，
 * 不连后端、不读 .env。浏览器固定为中文、上海时区、演示数据截止日 2026-11-20，
 * 按 1440×900、2 倍像素比截图，再在浏览器里用 canvas 转成 1 倍和 2 倍 WebP，
 * 写到 public/images/shots/。尺寸与 src/utils/assets.ts 的 DESKTOP_SHOT 一致。
 *
 * 依赖 erp-web 已经执行过 npm ci（借用它的 vite 和 playwright）。PDA 截图不在这里生成。
 */
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SITE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ERP_WEB = resolve(SITE_ROOT, '../erp-web')
const OUTPUT = join(SITE_ROOT, 'public/images/shots')
const PORT = 4190
const VIEWPORT = { width: 1440, height: 900 }
const WEBP_QUALITY = 0.9
/** 与演示数据的截止时间一致，工作台日期、“几分钟前”都按这个时间算 */
const FROZEN_TIME = '2026-11-20T10:30:00+08:00'
const ENTRY_ID = '/website-shots-entry.ts'

/**
 * 管理端入口：先装演示数据适配器，再加载正式的 main.ts。
 * 管理端外壳会读一些演示数据没有覆盖的接口（消息数、偏好等），这里给空结果，避免截图里出现报错提示。
 */
const ENTRY_CODE = `
import { installRequestAdapter } from '/src/api/http'
import { demoAdapter } from '/src/api/demo'

const EMPTY_PAGE = { items: [], nextCursor: null, total: 0 }
const SHELL_DEFAULTS = [
  [/^\\/notify\\/(unread-count|inbox\\/unread-count)$/, { count: 0, total: 0 }],
  [/^\\/notify\\/important-notices$/, []],
  [/^\\/notify\\/(inbox|messages)$/, EMPTY_PAGE],
  [/^\\/(me|users\\/me)\\/preferences$/, {}],
]

installRequestAdapter(async (config) => {
  try {
    return await demoAdapter(config)
  } catch (error) {
    const path = config.url ?? ''
    const fallback = SHELL_DEFAULTS.find(([pattern]) => pattern.test(path))
    if (error?.response?.status === 404 && fallback) {
      return { config, status: 200, statusText: '成功', headers: {}, data: { code: 200, message: '成功', data: structuredClone(fallback[1]) } }
    }
    console.warn('[website-shots] 未覆盖的接口', config.method, path)
    throw error
  }
})
await import('/src/main.ts')
`

/** 每张截图打开哪个页面、等什么出现。prepare 在截图前执行，用来点开详情等 */
const SHOTS = {
  // 带上近三个月的日期范围：日期框显示具体日期，列表正好铺满一屏
  orders: { path: '/sales-orders?dateFrom=2026-09-01&dateTo=2026-11-30', ready: 'text=XS-20261113-003' },
  detail: {
    path: '/sales-orders',
    ready: 'text=XS-20261113-003',
    async prepare(page) {
      // 页签只存在内存里：直接重新打开详情地址，页签栏只剩“工作台”和这张订单，不会出现两个“销售订单”
      const href = await page.getByRole('link', { name: 'XS-20261113-003' }).first().getAttribute('href')
      if (!href) throw new Error('销售订单列表里找不到 XS-20261113-003 的详情链接')
      await page.goto(new URL(href, page.url()).href)
      await page.getByText('库存预留记录').waitFor()
    },
  },
  quotes: { path: '/sales-quotes/98201', ready: 'text=SQ-DEMO-202611-1' },
  revaluation: { path: '/cost-revaluations/98301', ready: 'text=CR-DEMO-202611-001' },
  // 工作台放最后：先逛过上面几个页面，“最近访问”才有内容
  workbench: { path: '/', ready: 'text=近 12 个月金额趋势' },
}

const erpRequire = createRequire(join(ERP_WEB, 'package.json'))
/** 从 erp-web 的 node_modules 加载依赖；CommonJS 包的导出挂在 default 上，一并展开 */
async function load(name) {
  const module = await import(pathToFileURL(erpRequire.resolve(name)).href)
  return { ...(module.default ?? {}), ...module }
}

function websiteShotsEntry() {
  return {
    name: 'website-shots-entry',
    resolveId(id) {
      return id === ENTRY_ID ? '\0website-shots-entry' : undefined
    },
    load(id) {
      return id === '\0website-shots-entry' ? ENTRY_CODE : undefined
    },
    configureServer(server) {
      // 任何页面地址都返回同一个入口，路由交给管理端自己处理
      server.middlewares.use(async (req, res, next) => {
        const accept = req.headers.accept ?? ''
        if (req.method !== 'GET' || !accept.includes('text/html')) return next()
        try {
          const source = await readFile(join(ERP_WEB, 'index.html'), 'utf8')
          const replaced = source.replace(/<script type="module" src="[^"]+"><\/script>/, `<script type="module" src="${ENTRY_ID}"></script>`)
          if (replaced === source) throw new Error('erp-web/index.html 里没有找到入口脚本，截图入口无法替换')
          const html = await server.transformIndexHtml(req.url ?? '/', replaced)
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(html)
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

/** 截图转 WebP：在页面里画到 canvas 上编码，不需要额外的图片库 */
async function toWebp(page, png, width, height) {
  const base64 = await page.evaluate(
    async ({ data, width, height, quality }) => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + data
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      context.imageSmoothingQuality = 'high'
      context.drawImage(image, 0, 0, width, height)
      const blob = await new Promise((done) => canvas.toBlob(done, 'image/webp', quality))
      if (!blob || blob.type !== 'image/webp') throw new Error('浏览器不支持 WebP 编码')
      const bytes = new Uint8Array(await blob.arrayBuffer())
      let binary = ''
      for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
      return btoa(binary)
    },
    { data: png.toString('base64'), width, height, quality: WEBP_QUALITY },
  )
  return Buffer.from(base64, 'base64')
}

async function capture(page, key, shot) {
  await page.goto(`http://127.0.0.1:${PORT}${shot.path}`)
  await page.locator(shot.ready).first().waitFor({ timeout: 30_000 })
  if (shot.prepare) await shot.prepare(page)
  await page.evaluate(() => document.fonts.ready)
  // 等图表动画、骨架屏和懒加载结束，再把鼠标移出页面，避免悬停样式
  await page.waitForLoadState('networkidle')
  await page.mouse.move(VIEWPORT.width - 1, VIEWPORT.height - 1)
  await page.waitForTimeout(1200)
  const errors = await page.locator('.el-message--error, .el-alert--error').count()
  if (errors > 0) throw new Error(`${key} 页面上有错误提示，先修好演示数据再截图`)
  const png = await page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' })
  for (const [suffix, scale] of [['', 1], ['@2x', 2]]) {
    const webp = await toWebp(page, png, VIEWPORT.width * scale, VIEWPORT.height * scale)
    await writeFile(join(OUTPUT, `${key}${suffix}.webp`), webp)
    console.log(`${key}${suffix}.webp  ${Math.round(webp.length / 1024)} KB`)
  }
}

async function main() {
  const wanted = process.argv.slice(2)
  const unknown = wanted.filter((key) => !(key in SHOTS))
  if (unknown.length) throw new Error(`没有这些截图：${unknown.join('、')}；可选 ${Object.keys(SHOTS).join('、')}`)
  const keys = wanted.length ? Object.keys(SHOTS).filter((key) => wanted.includes(key)) : Object.keys(SHOTS)

  // Tailwind 的 content 路径按当前工作目录解析；不在 erp-web 里启动时一个工具类都不生成，
  // sr-only 失效，“当前公司”“日期快捷项”这类只给读屏用的标签会直接露出来
  process.chdir(ERP_WEB)
  const { createServer } = await load('vite')
  const { chromium } = await load('@playwright/test')
  const server = await createServer({
    root: ERP_WEB,
    configFile: join(ERP_WEB, 'vite.config.ts'),
    logLevel: 'warn',
    server: { host: '127.0.0.1', port: PORT, strictPort: true, open: false, proxy: {} },
    plugins: [websiteShotsEntry()],
  })
  await server.listen()
  // 原生日期框的格式跟浏览器界面语言走，不跟页面 locale 走，不加这个参数会显示 mm/dd/yyyy
  const browser = await chromium.launch({ args: ['--lang=zh-CN'] })
  try {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 2,
      locale: 'zh-CN',
      timezoneId: 'Asia/Shanghai',
      reducedMotion: 'reduce',
      colorScheme: 'light',
    })
    const page = await context.newPage()
    page.on('console', (message) => {
      if (message.text().startsWith('[website-shots]')) console.warn(message.text())
    })
    await page.clock.setFixedTime(new Date(FROZEN_TIME))
    // 只截工作台时也先逛一遍其他页面，让“最近访问”有内容
    const visits = keys.includes('workbench') ? Object.keys(SHOTS).filter((key) => key !== 'workbench' && !keys.includes(key)) : []
    for (const key of visits) {
      await page.goto(`http://127.0.0.1:${PORT}${SHOTS[key].path}`)
      await page.locator(SHOTS[key].ready).first().waitFor({ timeout: 30_000 })
    }
    for (const key of keys) await capture(page, key, SHOTS[key])
  } finally {
    await browser.close()
    await server.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
