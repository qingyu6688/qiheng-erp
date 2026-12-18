/** 侧栏按岗位把模块分成三组，组名只在每组第一个可见模块前出现 */
export const MODULE_GROUPS: Readonly<Record<string, string>> = {
  销售: '业务',
  采购: '业务',
  库存: '业务',
  生产: '业务',
  财务: '财务与客户',
  客户: '财务与客户',
  审批: '管理',
  分析: '管理',
  资料: '管理',
  设置: '管理',
}

/** 第 index 个可见模块前要显示的分组名；和前一个模块同组、或没有分组时返回空串 */
export function moduleGroupCaption(titles: readonly string[], index: number): string {
  const group = MODULE_GROUPS[titles[index] ?? ''] ?? ''
  const previous = MODULE_GROUPS[titles[index - 1] ?? ''] ?? ''
  return group && group !== previous ? group : ''
}

/**
 * 把工作台摘要里按单据类型的待处理数换算成“菜单 path → 数量”。
 * block.url 形如 /sales-orders?status=pending，去掉查询串和开头的斜杠就是菜单 path；同一 path 的数量相加，0 不记。
 */
export function countsByMenuPath(blocks: readonly { url: string; count: number }[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const block of blocks) {
    const path = block.url.split('?')[0]?.replace(/^\//, '') ?? ''
    if (path && block.count > 0) counts[path] = (counts[path] ?? 0) + block.count
  }
  return counts
}
