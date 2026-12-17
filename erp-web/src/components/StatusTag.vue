<script setup lang="ts">
import type { StatusTone } from '../types/status'

withDefaults(defineProps<{ label: string; tone?: StatusTone }>(), { tone: 'neutral' })
</script>

<template>
  <span class="status-tag" :data-tone="tone">{{ label }}</span>
</template>

<style scoped>
/* 状态标签：浅底 + 同色小圆点 + 一圈很淡的同色描边，文字始终可见 */
.status-tag {
  --tone: var(--erp-text-2);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 22px;
  padding: 0 8px 0 7px;
  border-radius: var(--erp-radius-sm);
  color: var(--tone);
  background: var(--el-fill-color-light);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--tone) 14%, transparent);
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
}

.status-tag::before {
  content: '';
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.85;
}

.status-tag[data-tone='info'] {
  --tone: var(--erp-primary-7);
  background: var(--erp-primary-1);
}

.status-tag[data-tone='success'] {
  --tone: var(--erp-success-text);
  background: var(--erp-success-bg);
}

.status-tag[data-tone='warning'] {
  --tone: var(--erp-warning-text);
  background: var(--erp-warning-bg);
}

.status-tag[data-tone='danger'] {
  --tone: var(--erp-danger-text);
  background: var(--erp-danger-bg);
}
</style>
