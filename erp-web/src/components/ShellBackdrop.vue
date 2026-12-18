<script setup lang="ts">
/**
 * 管理端外壳背后的风景：天空、远山、湖面倒影、云雾和两颗水晶球，全部用 SVG 和 CSS 画，不加载图片。
 * 纯装饰，对读屏隐藏；固定在视口上，页面滚动时不动，玻璃面板透出它的模糊色块。
 */
</script>

<template>
  <div class="shell-backdrop" aria-hidden="true">
    <svg viewBox="0 0 1440 1180" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="shell-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#9fc2ee" />
          <stop offset=".42" stop-color="#e6eefa" />
          <stop offset=".58" stop-color="#efe2f4" />
          <stop offset="1" stop-color="#d7e5f5" />
        </linearGradient>
        <linearGradient id="shell-lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#cfe0f3" />
          <stop offset="1" stop-color="#a9c4e6" />
        </linearGradient>
        <radialGradient id="shell-sun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#fff8ee" stop-opacity=".95" />
          <stop offset="1" stop-color="#fff8ee" stop-opacity="0" />
        </radialGradient>
        <filter id="shell-soft"><feGaussianBlur stdDeviation="22" /></filter>
      </defs>
      <rect width="1440" height="1180" fill="url(#shell-sky)" />
      <circle cx="1080" cy="470" r="260" fill="url(#shell-sun)" />
      <g filter="url(#shell-soft)" opacity=".95">
        <ellipse cx="320" cy="300" rx="300" ry="54" fill="#f1d9ef" />
        <ellipse cx="1150" cy="250" rx="260" ry="46" fill="#ddd2f6" />
        <ellipse cx="760" cy="560" rx="420" ry="40" fill="#f6ecf5" />
      </g>
      <path
        d="M0 640 L170 520 L300 590 L470 470 L640 585 L820 500 L990 590 L1160 515 L1300 575 L1440 535 L1440 700 L0 700Z"
        fill="#a8bde3"
        opacity=".95"
      />
      <path
        d="M0 690 L210 600 L380 660 L560 590 L760 670 L930 610 L1120 675 L1290 620 L1440 660 L1440 720 L0 720Z"
        fill="#7f9bcc"
        opacity=".92"
      />
      <rect y="718" width="1440" height="462" fill="url(#shell-lake)" />
      <g opacity=".4" transform="translate(0 1436) scale(1 -1)">
        <path
          d="M0 690 L210 600 L380 660 L560 590 L760 670 L930 610 L1120 675 L1290 620 L1440 660 L1440 720 L0 720Z"
          fill="#7f9ac7"
        />
      </g>
      <g stroke="#fff" stroke-opacity=".5" stroke-width="2">
        <path d="M180 820h220" />
        <path d="M820 870h300" />
        <path d="M460 960h180" />
        <path d="M1040 1010h240" />
      </g>
    </svg>
    <span class="shell-orb shell-orb-large" />
    <span class="shell-orb shell-orb-small" />
  </div>
</template>

<style scoped>
.shell-backdrop {
  position: fixed;
  z-index: 0;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  background: #dfe9f7;
}
.shell-backdrop svg {
  width: 100%;
  height: 100%;
}
/* 水晶球：左下一颗大的、右上一颗小的，只露出一半，不压在内容中间 */
.shell-orb {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(
    circle at 32% 28%,
    rgb(255 255 255 / 95%),
    rgb(214 228 250 / 45%) 38%,
    rgb(181 170 236 / 25%) 70%,
    rgb(255 255 255 / 5%)
  );
  box-shadow: inset -12px -18px 40px rgb(120 140 210 / 25%);
}
.shell-orb-large {
  left: -60px;
  bottom: 12%;
  width: 220px;
  height: 220px;
}
.shell-orb-small {
  right: -40px;
  top: 10%;
  width: 150px;
  height: 150px;
}
</style>
