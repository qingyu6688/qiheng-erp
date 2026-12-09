/** 仓库、站点地址与版本号。发布新版本时只改这里 */
export const REPO = 'https://github.com/qingyu6688/qiheng-erp'
/** 正式站点地址，用于 canonical、分享图和站点地图；GitHub Pages 上的副本也指向这里，避免搜索引擎把两处当成两份内容 */
export const SITE_URL = 'https://qiheng.site'
/** 当前可下载的最新版本，下载、校验和 clone 命令都用它 */
export const VERSION = '2.0.0-rc.2'
export const RELEASE_URL = `${REPO}/releases/tag/v${VERSION}`
/**
 * 当前产品版本线，导航栏标志旁的版本徽标也用它。对应 main 分支上开发中、还没有发布包的版本；
 * 发布后把 VERSION 改成对应标签，并删掉页面上的“开发版”说明。
 */
export const DEV_VERSION = '2.1'

/** 预渲染并写入站点地图的页面，与 router/routes.ts 保持一致 */
export const SITEMAP_PATHS: readonly string[] = ['/', '/en/', '/features/ai/', '/quick-start/']

/** GitHub 上 docs/ 目录下文档的地址 */
export function repoDoc(path: string): string {
  return `${REPO}/blob/main/docs/${path}`
}

/** 开发版功能还没有 Release 页，首屏公告和“2.1 新增”都指向更新日志 */
export const CHANGELOG_URL = repoDoc('更新日志.md')
