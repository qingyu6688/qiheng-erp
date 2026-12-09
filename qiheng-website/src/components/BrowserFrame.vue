<script setup lang="ts">
import { DESKTOP_SHOT } from '@/utils/assets'

/** 带浏览器窗口栏的截图外框，显示区域与桌面截图同比例，截图不会被裁边 */
const FRAME_RATIO = `${DESKTOP_SHOT.width} / ${DESKTOP_SHOT.height}`
withDefaults(defineProps<{ url: string; label?: string; loading?: boolean }>(), { label: undefined, loading: false })
</script>

<template>
  <div class="bezel">
    <figure class="shot" :aria-label="label">
      <div class="bar"><i></i><i></i><i></i><span>{{ url }}</span></div>
      <div class="frame" :class="{ 'is-loading': loading }" :style="{ aspectRatio: FRAME_RATIO }"><slot /></div>
    </figure>
  </div>
</template>
