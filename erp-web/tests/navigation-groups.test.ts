import { describe, expect, it } from 'vitest'
import { countsByMenuPath, moduleGroupCaption } from '../src/utils/navigation-groups'

describe('侧栏分组', () => {
  it('分组名只出现在每组第一个可见模块前', () => {
    const titles = ['销售', '采购', '库存', '财务', '客户', '审批', '资料']
    expect(titles.map((_, index) => moduleGroupCaption(titles, index))).toEqual([
      '业务',
      '',
      '',
      '财务与客户',
      '',
      '管理',
      '',
    ])
  })

  it('没有权限的模块被过滤后，分组名落到该组剩下的第一个模块', () => {
    const titles = ['库存', '客户', '分析']
    expect(titles.map((_, index) => moduleGroupCaption(titles, index))).toEqual(['业务', '财务与客户', '管理'])
  })

  it('不认识的模块不显示分组名', () => {
    expect(moduleGroupCaption(['新模块'], 0)).toBe('')
  })
})

describe('菜单待处理数', () => {
  it('按菜单 path 汇总，去掉查询串，0 不记', () => {
    expect(
      countsByMenuPath([
        { url: '/sales-orders?status=pending', count: 1 },
        { url: '/purchase-orders?status=pending', count: 2 },
        { url: '/sales-orders?status=change_pending', count: 3 },
        { url: '/shipments?signOverdue=true', count: 0 },
        { url: '', count: 5 },
      ]),
    ).toEqual({ 'sales-orders': 4, 'purchase-orders': 2 })
  })
})
