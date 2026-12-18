<script setup lang="ts">
import { computed } from 'vue'
import { formatMoney } from '../utils/format'

const props = defineProps<{
  title: string
  value: string
  previousMonth?: string
  previousYear?: string
  trend: number[]
}>()
const percentage = new Intl.NumberFormat('zh-CN', {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
})
function change(previous?: string): string {
  const baseline = Number(previous)
  return Number.isFinite(baseline) && baseline !== 0
    ? percentage.format((Number(props.value) - baseline) / Math.abs(baseline))
    : '—'
}
// 只标方向不评好坏：应收上升未必是好事，所以箭头统一用中性色
function direction(previous?: string): 'up' | 'down' | 'flat' {
  const baseline = Number(previous)
  if (!Number.isFinite(baseline) || baseline === 0) return 'flat'
  const current = Number(props.value)
  return current > baseline ? 'up' : current < baseline ? 'down' : 'flat'
}
const gradientId = `metric-area-${Math.random().toString(36).slice(2, 9)}`
const area = computed(() => (points.value ? `0,36 ${points.value} 120,36` : ''))
const coordinates = computed(() => {
  if (props.trend.length < 2) return []
  const minimum = Math.min(...props.trend)
  const range = Math.max(...props.trend) - minimum
  return props.trend.map((value, index) => {
    const x = (index * 120) / (props.trend.length - 1)
    const y = range ? 31 - ((value - minimum) * 26) / range : 18
    return `${x},${y}`
  })
})
const points = computed(() => coordinates.value.join(' '))
// 最后一个点是还没过完的本月，实线画到上月，本月这一段用虚线，避免看成“下滑”
const settledPoints = computed(() =>
  coordinates.value.length > 2 ? coordinates.value.slice(0, -1).join(' ') : points.value,
)
const currentSegment = computed(() =>
  coordinates.value.length > 2 ? coordinates.value.slice(-2).join(' ') : '',
)
</script>

<template>
  <section class="panel metric-card" :class="{ 'has-trend': points }">
    <header>
      <h2>{{ title }}</h2>
      <span>元</span>
    </header>
    <strong>{{ formatMoney(value) }}</strong>
    <div v-if="previousMonth !== undefined || previousYear !== undefined" class="metric-comparison">
      <span :data-direction="direction(previousYear)"
        >同比 <b>{{ change(previousYear) }}</b></span
      >
      <span :data-direction="direction(previousMonth)"
        >环比 <b>{{ change(previousMonth) }}</b></span
      >
    </div>
    <svg
      v-if="points"
      class="metric-sparkline"
      viewBox="0 0 120 36"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="currentColor" stop-opacity="0.18" />
          <stop offset="1" stop-color="currentColor" stop-opacity="0" />
        </linearGradient>
      </defs>
      <polygon :points="area" :fill="`url(#${gradientId})`" />
      <polyline
        :points="settledPoints"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        vector-effect="non-scaling-stroke"
      />
      <polyline
        v-if="currentSegment"
        class="metric-current"
        :points="currentSegment"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-dasharray="3 3"
        vector-effect="non-scaling-stroke"
      />
    </svg>
  </section>
</template>

<style scoped>
.metric-card {
  --metric: var(--el-color-primary);
  position: relative;
  min-width: 0;
  padding: 16px 18px 10px;
  overflow: hidden;
  isolation: isolate;
}
/* 右上角一团很淡的强调色，让四张卡片一眼能分开；没有走势线的卡片不加，免得像一块污渍 */
.metric-card:not(.has-trend)::before {
  display: none;
}
.metric-card::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: -40% -30% auto auto;
  width: 70%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in srgb, var(--metric) 12%, transparent), transparent);
}
[data-trade='purchase'] .metric-card,
.metric-card[data-trade='purchase'] {
  --metric: #0d9488;
}
.metric-card[data-trade='receivable'] {
  --metric: #ad6800;
}
.metric-card[data-trade='inventory'] {
  --metric: #722ed1;
}
.metric-card header {
  display: flex;
  gap: 8px;
  justify-content: space-between;
  align-items: baseline;
}
.metric-card h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: var(--erp-text-2);
  font-size: 13px;
  font-weight: 500;
}
.metric-card h2::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 3px;
  background: var(--metric);
}
.metric-card header span,
.metric-comparison {
  color: var(--erp-text-2);
  font-size: 12px;
}
.metric-card strong {
  display: block;
  margin: 8px 0 6px;
  font-size: clamp(22px, 2.3vw, 30px);
  font-weight: 650;
  line-height: 1.2;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.metric-comparison {
  display: flex;
  gap: 4px 12px;
  flex-wrap: wrap;
}
.metric-comparison b {
  color: var(--erp-text-1);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.metric-comparison [data-direction='up'] b::before {
  content: '↑ ';
}
.metric-comparison [data-direction='down'] b::before {
  content: '↓ ';
}
.metric-sparkline {
  display: block;
  width: calc(100% + 36px);
  height: 36px;
  margin: 6px -18px -10px;
  color: var(--metric);
}
[data-trade='purchase'] .metric-sparkline {
  color: #0d9488;
}
[data-trade='receivable'] .metric-sparkline {
  color: #ad6800;
}
[data-trade='inventory'] .metric-sparkline {
  color: #722ed1;
}
</style>
