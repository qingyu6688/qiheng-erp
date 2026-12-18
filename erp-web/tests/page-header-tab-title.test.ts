import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import PageHeader from '../src/components/PageHeader.vue'
import { workTabTitle } from '../src/utils/workbench-preferences'

describe('详情页页签名', () => {
  it('页头把单号报给外壳，单号变化时同步更新', async () => {
    const setTitle = vi.fn()
    const wrapper = mount(PageHeader, {
      props: { title: 'XS-20261113-003', backLabel: '返回销售订单', backTo: '/sales-orders' },
      global: { provide: { [workTabTitle as symbol]: setTitle }, stubs: { RouterLink: true } },
    })
    expect(setTitle).toHaveBeenLastCalledWith('XS-20261113-003')
    await wrapper.setProps({ title: 'XS-20261118-004' })
    await nextTick()
    expect(setTitle).toHaveBeenLastCalledWith('XS-20261118-004')
    wrapper.unmount()
  })

  it('没有页签的外壳（只读演示）不提供时不报错', () => {
    const wrapper = mount(PageHeader, {
      props: { title: 'XS-20261113-003', backLabel: '返回销售订单', backTo: '/sales-orders' },
      global: { stubs: { RouterLink: true } },
    })
    expect(wrapper.get('h1').text()).toBe('XS-20261113-003')
    wrapper.unmount()
  })
})
