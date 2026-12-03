<!-- 布局容器 -->
<template>
  <div class="app-layout">
    <aside id="app-sidebar">
      <ArtSidebarMenu />
    </aside>

    <main id="app-main">
      <div id="app-header">
        <ArtHeaderBar />
      </div>
      <div id="app-content">
        <ArtPageContent />
      </div>
    </main>

    <div id="app-global">
      <ArtGlobalComponent />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useBrandStore } from '@/store/modules/brand'

  defineOptions({ name: 'AppLayout' })

  const brandStore = useBrandStore()

  // 后台布局挂载时读取一次当前启用的品牌，用于左上角 logo 名称 / 图片
  onMounted(() => {
    brandStore.ensureBrandLoaded()
  })
</script>

<style lang="scss" scoped>
  @use './style';
</style>
