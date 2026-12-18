<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Box, House, ShoppingCart, Tickets, DataAnalysis, Menu, User, Tools, Wallet, Fold, Expand, ArrowDown, ChatDotRound } from '@element-plus/icons-vue'
import BrandMark from '../components/BrandMark.vue'
import ShellBackdrop from '../components/ShellBackdrop.vue'
import DisplayDensitySelect from '../components/DisplayDensitySelect.vue'
import DemoDocumentDrawer from './DemoDocumentDrawer.vue'
import { demoReports, demoSalesKinds, demoPurchaseKinds, demoCrmPages, demoManufacturingPages, demoFinancePages, demoAiPages, demoSalesExtraPages, demoPurchaseExtraPages } from './scope'
import { recentWorkPages } from '../utils/workbench-preferences'
import type { RecentWorkPage } from '../utils/workbench-preferences'

const route = useRoute()
const router = useRouter()
provide('erp.aiSourcePreview', (id: string): void => { void router.push('/ai/sources/' + encodeURIComponent(id)) })
provide('erp.previewWiki', (path: string): void => { void router.push(path) })
const menuOpen = ref(false)
const sidebarCollapsed = ref(false)
const title = computed(() => String(route.meta.title ?? '工作台'))
const recent = ref<RecentWorkPage[]>([])
provide(recentWorkPages, recent)
watch(() => route.path, (path) => {
  if (path === '/') return
  recent.value = [{ path: route.fullPath, title: title.value }, ...recent.value.filter((item) => item.path.split('?')[0] !== path)].slice(0, 5)
})
function focusContent(): void {
  document.getElementById('demo-content')?.focus()
}
const groups = [
  { title: '销售', icon: Tickets, items: [...demoSalesKinds, ...demoSalesExtraPages] },
  { title: '采购', icon: ShoppingCart, items: [...demoPurchaseKinds, ...demoPurchaseExtraPages] },
  { title: '客户关系', icon: User, items: demoCrmPages },
  { title: '库存', icon: Box, items: [{ path: 'inventory-balances', title: '实时库存' }, { path: 'warehouse-locations', title: '仓库库位' }, { path: 'cost-revaluations', title: '成本重估' }] },
  { title: '生产', icon: Tools, items: demoManufacturingPages },
  { title: '财务', icon: Wallet, items: demoFinancePages },
  { title: '业务报表', icon: DataAnalysis, items: demoReports.map((item) => ({ path: 'reports/' + item.type, title: item.title })) },
  { title: 'AI 与知识', icon: ChatDotRound, items: demoAiPages },
]
</script>

<template>
  <div class="demo-layout" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
    <ShellBackdrop />
    <a class="demo-skip" href="#demo-content" @click.prevent="focusContent">跳到主要内容</a>
    <aside class="demo-sidebar" :class="{ open: menuOpen }" @keydown.esc="menuOpen = false">
      <router-link to="/" class="demo-brand" @click="menuOpen = false"><BrandMark compact /><strong>柒衡 ERP <small>只读演示</small></strong></router-link>
      <nav aria-label="演示导航" @click="(event) => { if ((event.target as HTMLElement).closest('a')) menuOpen = false }">
        <router-link to="/" class="demo-home" exact-active-class="active"><House /><span>工作台</span></router-link>
        <details v-for="group in groups" :key="group.title" :open="sidebarCollapsed || group.items.some((item) => route.path.startsWith('/' + item.path))" :class="{ 'is-active': group.items.some((item) => route.path.startsWith('/' + item.path)) }">
          <summary @click="(event) => { if (sidebarCollapsed) event.preventDefault() }"><component :is="group.icon" /><span>{{ group.title }}</span><ArrowDown class="demo-chevron" /></summary>
          <div class="demo-module-items">
            <strong class="demo-flyout-title">{{ group.title }}</strong>
            <router-link v-for="item in group.items" :key="item.path" :to="'/' + item.path" active-class="active">{{ item.title }}</router-link>
          </div>
        </details>
      </nav>
      <a class="demo-back" href="https://qiheng.site/">← 返回产品官网</a>
    </aside>
    <div class="demo-body">
      <header class="demo-topbar">
        <button class="demo-menu" aria-label="展开导航" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen"><Menu /></button>
        <button class="demo-collapse" :aria-label="sidebarCollapsed ? '展开侧栏' : '收起侧栏'" :aria-expanded="!sidebarCollapsed" @click="sidebarCollapsed = !sidebarCollapsed"><component :is="sidebarCollapsed ? Expand : Fold" /></button>
        <div class="demo-topbar-right"><DisplayDensitySelect /><span>柒衡商贸 · 示例公司</span><span class="demo-avatar">访</span></div>
      </header>
      <div class="demo-notice" role="note"><strong>只读演示</strong><span>虚构数据 · 样例截至 2026-11-20 · 可筛选、查看单据与报表</span><a href="https://qiheng.site/quick-start/">部署完整版本 ↗</a></div>
      <main id="demo-content" class="demo-content content" tabindex="-1"><router-view :key="route.path" /></main>
      <footer class="demo-footer">柒衡 ERP 2.1 · 演示数据不代表真实经营情况 · <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">鄂ICP备2026068130号-1</a></footer>
      <DemoDocumentDrawer />
    </div>
  </div>
</template>

<style scoped>
/* 外观 3.0：侧栏放在冷灰画布上，右侧是一张内嵌的圆角工作纸；结构和折叠交互沿用 2.1 */
.demo-layout { --demo-sidebar-width: 224px; display: flex; min-height: 100vh; background: var(--erp-canvas); }
.demo-sidebar { width: var(--demo-sidebar-width); background: transparent; position: fixed; inset: 0 auto 0 0; display: flex; flex-direction: column; z-index: 30; }
.demo-brand { display: flex; align-items: center; gap: 10px; min-height: 72px; padding: 16px 20px; color: var(--erp-text-1); text-decoration: none; flex-shrink: 0; }
.demo-brand :deep(svg) { width: 32px; height: 32px; }
.demo-brand strong { font-size: 17px; white-space: nowrap; }
.demo-brand small { display: block; color: var(--erp-text-3); font-size: 11px; font-weight: 400; margin-top: 2px; letter-spacing: 2px; }
nav { flex: 1; overflow-y: auto; padding: 4px 12px 20px; }
nav details { margin-top: 4px; }
nav summary { cursor: pointer; display: flex; gap: 10px; align-items: center; min-height: 42px; padding: 8px 12px; border-radius: var(--erp-radius); color: var(--erp-text-2); font-size: 14px; list-style: none; }
nav summary::-webkit-details-marker { display: none; }
nav svg { width: 18px; height: 18px; flex-shrink: 0; }
nav .demo-chevron { width: 12px; height: 12px; margin-left: auto; transform: rotate(-90deg); }
nav details[open] .demo-chevron { transform: none; }
nav .is-active > summary { color: var(--erp-primary-6); }
nav a { display: flex; align-items: center; gap: 10px; min-height: 34px; padding: 6px 12px; color: var(--erp-text-2); text-decoration: none; border-radius: var(--erp-radius); font-size: 13px; }
nav a:hover, nav summary:hover { background: rgb(255 255 255 / 60%); }
nav a.active { background: var(--erp-surface); color: var(--erp-primary-7); font-weight: 600; box-shadow: var(--erp-shadow-1), 0 0 0 1px rgb(23 37 64 / 5%); }
nav .demo-home { min-height: 42px; padding-left: 12px; font-size: 14px; }
.demo-module-items { padding: 2px 0 8px 28px; }
.demo-flyout-title { display: none; }
.demo-back { margin: 0 20px 20px; padding-top: 15px; border-top: 1px solid rgb(23 37 64 / 10%); color: var(--erp-text-2); font-size: 12px; text-decoration: none; }
.demo-body { margin: 8px 8px 8px var(--demo-sidebar-width); width: calc(100% - var(--demo-sidebar-width) - 8px); min-height: calc(100vh - 16px); min-width: 0; display: flex; flex-direction: column; border-radius: var(--erp-radius-lg); background: var(--erp-sheet); box-shadow: 0 0 0 1px rgb(23 37 64 / 7%), 0 2px 6px rgb(23 37 64 / 5%); overflow: hidden; }
.demo-topbar { min-height: 60px; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; border-bottom: 1px solid var(--erp-divider); }
.demo-topbar-right { display: flex; align-items: center; gap: 16px; font-size: 12px; color: var(--erp-text-2); }
.demo-avatar { display: grid; place-items: center; width: 30px; height: 30px; background: linear-gradient(160deg, var(--erp-primary-5), var(--erp-primary-7)); color: #fff; border-radius: 9px; font-weight: 600; }
.demo-notice { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 12px 24px 0; padding: 10px 14px; border-radius: var(--erp-radius); background: var(--erp-primary-1); box-shadow: inset 0 0 0 1px var(--erp-primary-2); font-size: 12px; color: var(--erp-text-2); }
.demo-notice strong, .demo-notice a { color: var(--erp-primary-7); }
.demo-notice a { margin-left: auto; text-decoration: none; font-weight: 500; }
.demo-content { width: 100%; max-width: none; padding: 16px 24px 24px; min-width: 0; flex: 1; }
.demo-footer { padding: 16px 24px 24px; color: var(--erp-text-3); font-size: 11px; }
.demo-footer a { color: inherit; text-decoration: none; }
.demo-menu, .demo-collapse { display: grid; place-items: center; border: 0; background: transparent; color: var(--erp-text-2); width: 34px; height: 34px; padding: 8px; border-radius: var(--erp-radius); cursor: pointer; }
.demo-collapse:hover { background: var(--erp-fill-1); }
.demo-menu { display: none; }
.demo-skip { position: fixed; top: -60px; z-index: 100; padding: 12px; background: var(--erp-bg); }
.demo-skip:focus { top: 4px; }
@media (min-width: 641px) {
  .sidebar-collapsed { --demo-sidebar-width: 72px; }
  .sidebar-collapsed .demo-brand { justify-content: center; padding: 20px 10px; }
  .sidebar-collapsed .demo-brand strong, .sidebar-collapsed .demo-back, .sidebar-collapsed .demo-chevron { display: none; }
  .sidebar-collapsed nav { padding-inline: 8px; }
  .sidebar-collapsed nav summary, .sidebar-collapsed .demo-home { flex-direction: column; justify-content: center; gap: 2px; min-height: 52px; padding: 6px 0; font-size: 11px; }
  .sidebar-collapsed .demo-module-items { display: none; position: fixed; inset: 76px auto 20px 72px; width: 224px; overflow-y: auto; padding: 12px; border: 1px solid var(--erp-border-1); border-radius: var(--erp-radius-card); background: var(--erp-surface); box-shadow: var(--erp-shadow-3); }
  .sidebar-collapsed details:hover .demo-module-items, .sidebar-collapsed details:focus-within .demo-module-items { display: block; }
  .sidebar-collapsed .demo-flyout-title { display: block; padding: 4px 12px 10px; font-size: 14px; }
}
@media (max-width: 900px) { .demo-content { padding: 18px; } .demo-topbar { padding-left: 18px; padding-right: 18px; } .demo-notice { margin-inline: 18px; } .demo-topbar-right > span:not(.demo-avatar) { display: none; } }
@media (max-width: 640px) { .demo-sidebar { display: none; top: 60px; width: 224px; background: var(--erp-canvas); box-shadow: var(--erp-shadow-3); } .demo-sidebar.open { display: flex; } .demo-body { width: 100%; margin: 0; border-radius: 0; box-shadow: none; min-height: 100vh; } .demo-menu { display: grid; } .demo-collapse { display: none; } .demo-content { padding: 16px 10px; } .demo-notice { gap: 4px 10px; margin-inline: 10px; } .demo-notice a { margin-left: 0; } .demo-topbar-right { gap: 10px; } }

/*
 * 外观 4.0 冰晶玻璃，和管理端同一套变量（styles/glass.css）。
 * 侧栏和工作区的模糊都放在 ::before 上：收起时的浮出菜单、单据抽屉是 position: fixed，
 * 容器自身带 backdrop-filter 会把它们困在容器里。
 */
.demo-layout { position: relative; isolation: isolate; background: transparent; }
.demo-sidebar { inset: 12px auto 12px 12px; width: calc(var(--demo-sidebar-width) - 12px); isolation: isolate; border: 1px solid var(--glass-edge); border-radius: 28px; background: var(--glass-sidebar); box-shadow: var(--glass-highlight), var(--glass-shadow-2); }
.demo-sidebar::before, .demo-body::before { content: ''; position: absolute; z-index: -1; inset: 0; border-radius: inherit; pointer-events: none; }
.demo-sidebar::before { -webkit-backdrop-filter: var(--glass-blur-2); backdrop-filter: var(--glass-blur-2); }
.demo-brand { min-height: 0; padding: 16px 16px 10px; }
nav a:hover, nav summary:hover { background: var(--glass-hover); }
nav a.active { background: var(--glass-current); box-shadow: var(--glass-current-shadow); }
nav .is-active > summary { color: #1f2b44; font-weight: 600; }
nav .is-active > summary svg:first-child { color: var(--el-color-primary); }
.demo-module-items { margin-left: 22px; padding: 2px 0 8px 12px; border-left: 1px solid var(--glass-edge-strong); }
.demo-back { margin: 0 16px 16px; border-top-color: var(--glass-edge); }
.demo-body { position: relative; z-index: 1; isolation: isolate; margin: 12px 12px 12px calc(var(--demo-sidebar-width) + 12px); width: calc(100% - var(--demo-sidebar-width) - 24px); min-height: calc(100vh - 24px); border: 1px solid var(--glass-edge); border-radius: 32px; background: var(--glass-1); box-shadow: var(--glass-highlight), var(--glass-shadow-1); }
.demo-body::before { -webkit-backdrop-filter: var(--glass-blur-1); backdrop-filter: var(--glass-blur-1); }
.demo-topbar { min-height: 56px; margin: 12px 12px 0; padding: 0 12px; border: 1px solid var(--glass-edge); border-radius: 24px; background: var(--glass-2); -webkit-backdrop-filter: var(--glass-blur-2); backdrop-filter: var(--glass-blur-2); box-shadow: var(--glass-highlight), var(--glass-shadow-2); }
.demo-notice { margin: 12px 16px 0; background: rgb(42 91 215 / 10%); box-shadow: inset 0 0 0 1px rgb(42 91 215 / 18%); color: var(--glass-text-2); }
.demo-content { padding: 16px 16px 24px; }
.demo-footer { color: var(--glass-text-2); }
.demo-collapse:hover { background: var(--glass-hover); }
@media (min-width: 641px) {
  .sidebar-collapsed .demo-module-items { margin-left: 0; border: 1px solid var(--glass-edge-strong); border-radius: 20px; background: rgb(255 255 255 / 84%); -webkit-backdrop-filter: var(--glass-blur-2); backdrop-filter: var(--glass-blur-2); box-shadow: var(--glass-highlight), var(--glass-shadow-3); }
}
@media (max-width: 900px) { .demo-notice { margin-inline: 12px; } }
@media (max-width: 640px) {
  .demo-sidebar { inset: 60px auto 0 0; width: 224px; border-radius: 0 24px 24px 0; background: rgb(244 247 252 / 96%); }
  .demo-body { margin: 0; width: 100%; min-height: 100vh; border: 0; border-radius: 0; box-shadow: none; }
  .demo-topbar { margin: 0; border-width: 0 0 1px; border-radius: 0; }
}
</style>
