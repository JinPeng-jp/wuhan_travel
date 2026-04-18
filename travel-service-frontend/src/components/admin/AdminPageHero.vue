<script setup lang="ts">
withDefaults(
  defineProps<{
    /** 左上角小标签，如「玩转武汉」 */
    label?: string
    /** 主标题 */
    title: string
    /** 纯文案说明；若使用 #description 插槽则忽略此项 */
    description?: string
  }>(),
  {
    label: '',
    description: '',
  },
)
</script>

<template>
  <section class="admin-page-hero">
    <div class="admin-page-hero__left">
      <p v-if="label" class="admin-page-hero__label">{{ label }}</p>
      <h1 class="admin-page-hero__title">{{ title }}</h1>
      <div class="admin-page-hero__desc">
        <slot name="description">
          <span v-if="description">{{ description }}</span>
        </slot>
      </div>
    </div>
    <div v-if="$slots.end" class="admin-page-hero__end">
      <slot name="end" />
    </div>
  </section>
</template>

<style scoped>
.admin-page-hero {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px 32px;
  flex-wrap: wrap;
  margin-bottom: 22px;
  padding: 26px 32px 28px;
  border-radius: 22px;
  color: #f8fafc;
  background: linear-gradient(115deg, #0c1929 0%, #0f2847 28%, #134e4a 72%, #0d3d34 100%);
  box-shadow:
    0 18px 44px rgba(12, 25, 41, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.admin-page-hero::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(900px 240px at 88% 0%, rgba(56, 189, 248, 0.18), transparent 55%),
    radial-gradient(520px 200px at 0% 100%, rgba(99, 102, 241, 0.12), transparent 50%);
  border-radius: inherit;
}

.admin-page-hero__left {
  position: relative;
  z-index: 1;
  flex: 1;
  min-width: 0;
}

.admin-page-hero__label {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(226, 232, 240, 0.72);
}

.admin-page-hero__title {
  margin: 0 0 10px;
  font-size: clamp(26px, 3.2vw, 34px);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: 0.02em;
  text-shadow: 0 2px 18px rgba(0, 0, 0, 0.25);
}

.admin-page-hero__desc {
  margin: 0;
  max-width: 720px;
  font-size: 14px;
  line-height: 1.65;
  color: rgba(241, 245, 249, 0.88);
}

.admin-page-hero__desc:empty {
  display: none;
}

.admin-page-hero__end {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-shrink: 0;
  gap: 12px;
}

.admin-page-hero__end :deep(.el-button--large) {
  padding-left: 22px;
  padding-right: 22px;
  font-weight: 600;
  border-radius: 12px;
  box-shadow: 0 8px 22px rgba(37, 99, 235, 0.35);
}

.admin-page-hero__end :deep(.el-button.is-plain) {
  box-shadow: none;
  border-color: rgba(255, 255, 255, 0.35);
  color: #e0f2fe;
  background: rgba(255, 255, 255, 0.08);
}

.admin-page-hero__end :deep(.el-button.is-plain:hover) {
  border-color: rgba(255, 255, 255, 0.55);
  color: #fff;
  background: rgba(255, 255, 255, 0.14);
}
</style>

<!-- 插槽内来自父级的 Element 链接等 -->
<style>
.admin-page-hero__desc code {
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
  color: #e0f2fe;
  background: rgba(15, 23, 42, 0.35);
  border: 1px solid rgba(148, 163, 184, 0.25);
}

.admin-page-hero__desc strong {
  font-weight: 700;
  color: #fff;
}

.admin-page-hero__desc .el-link {
  font-weight: 600;
  vertical-align: baseline;
}

.admin-page-hero__desc .el-link,
.admin-page-hero__desc .el-link:hover {
  --el-link-text-color: #bae6fd;
  --el-link-hover-text-color: #fff;
}
</style>
