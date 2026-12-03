/**
 * 品牌信息 Store
 *
 * 后台「品牌管理」中启用的品牌，会同步影响：
 * - 后台左上角 logo 区域的品牌名称与 logo 图片
 * - 前台站点的 Logo、页脚版权信息
 *
 * 品牌管理页保存 / 启停 / 删除后调用 refreshBrand()，
 * 即可让后台顶部信息立即更新，无需刷新页面。
 *
 * @module store/modules/brand
 */
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchGetActiveBrand, type BrandListItem } from '@/api/brand'

export const useBrandStore = defineStore('brandStore', () => {
  /** 当前启用的品牌（后台未配置时为 null） */
  const activeBrand = ref<BrandListItem | null>(null)
  /** 是否正在读取品牌信息 */
  const loading = ref(false)
  /** 是否已经成功读取过一次（避免布局组件重复请求） */
  const loaded = ref(false)

  /** 品牌名称（未配置时为空串，由使用方回退到系统默认名称） */
  const brandName = computed(() => activeBrand.value?.name?.trim() || '')
  /** 品牌 logo（base64 dataURL 或图片地址，未配置时为空串） */
  const brandLogo = computed(() => activeBrand.value?.logo || '')

  /** 重新读取当前启用的品牌 */
  const refreshBrand = async () => {
    loading.value = true
    try {
      activeBrand.value = await fetchGetActiveBrand()
      loaded.value = true
    } catch (error) {
      // 读取失败时保留上一次的品牌信息，避免后台顶部名称闪烁
      console.error('[brand] 读取品牌信息失败', error)
    } finally {
      loading.value = false
    }
  }

  /** 首次使用时加载品牌信息 */
  const ensureBrandLoaded = async () => {
    if (loaded.value || loading.value) return
    await refreshBrand()
  }

  return {
    activeBrand,
    brandName,
    brandLogo,
    loading,
    loaded,
    refreshBrand,
    ensureBrandLoaded
  }
})
