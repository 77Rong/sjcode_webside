<!-- 品牌管理页面 -->
<!-- 表格形态：序号 / 品牌名称 / 品牌logo / 版权信息 / 备案号 / 状态开关 / 编辑管理 -->
<template>
  <div class="art-full-height">
    <ElCard class="art-table-card">
      <ArtTableHeader
        v-model:columns="columnChecks"
        v-model:showSearchBar="showSearchBar"
        :loading="loading"
        @refresh="refreshData"
      >
        <template #left>
          <ElSpace wrap>
            <ElButton type="primary" @click="showDialog('add')" v-ripple>新增品牌</ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <!-- 表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
        <!-- 状态开关 -->
        <template #status="{ row }">
          <ElSwitch
            :model-value="row.enabled"
            inline-prompt
            active-text="启用"
            inactive-text="停用"
            @change="(val: string | number | boolean) => handleToggleStatus(row, val)"
          />
        </template>
      </ArtTable>
    </ElCard>

    <!-- 品牌新增 / 编辑弹窗 -->
    <BrandDialog
      v-model="dialogVisible"
      :type="dialogType"
      :brand-data="currentBrandData"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup lang="ts">
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { useTable } from '@/hooks/core/useTable'
  import { ButtonMoreItem } from '@/components/core/forms/art-button-more/index.vue'
  import ArtButtonMore from '@/components/core/forms/art-button-more/index.vue'
  import BrandDialog from './modules/brand-dialog.vue'
  import {
    fetchCreateBrand,
    fetchDeleteBrand,
    fetchGetBrandList,
    fetchUpdateBrand
  } from '@/api/brand'
  import type { BrandListItem } from '@/api/brand'
  import { useBrandStore } from '@/store/modules/brand'

  defineOptions({ name: 'Brand' })

  const brandStore = useBrandStore()

  const showSearchBar = ref(false)
  const dialogVisible = ref(false)
  const dialogType = ref<'add' | 'edit'>('add')
  const currentBrandData = ref<BrandListItem | undefined>(undefined)

  const {
    columns,
    columnChecks,
    data,
    loading,
    pagination,
    refreshData,
    handleSizeChange,
    handleCurrentChange
  } = useTable({
    core: {
      apiFn: fetchGetBrandList,
      apiParams: {
        current: 1,
        size: 10
      },
      columnsFactory: () => [
        {
          type: 'globalIndex',
          label: '序号',
          width: 70
        },
        {
          prop: 'name',
          label: '品牌名称',
          minWidth: 140
        },
        {
          prop: 'logo',
          label: '品牌logo',
          width: 140,
          formatter: (row: BrandListItem) =>
            row.logo
              ? h('img', {
                  src: row.logo,
                  alt: row.name,
                  class: 'brand-logo-img'
                })
              : h('span', { class: 'brand-logo-empty' }, '—')
        },
        {
          prop: 'copyright',
          label: '版权信息',
          minWidth: 200,
          showOverflowTooltip: true
        },
        {
          prop: 'icp',
          label: '备案号',
          minWidth: 180,
          showOverflowTooltip: true
        },
        {
          prop: 'enabled',
          label: '状态',
          width: 100,
          useSlot: true,
          slotName: 'status'
        },
        {
          prop: 'operation',
          label: '编辑管理',
          width: 110,
          fixed: 'right',
          formatter: (row: BrandListItem) =>
            h('div', [
              h(ArtButtonMore, {
                list: [
                  {
                    key: 'edit',
                    label: '编辑品牌',
                    icon: 'ri:edit-2-line'
                  },
                  {
                    key: 'delete',
                    label: '删除品牌',
                    icon: 'ri:delete-bin-4-line',
                    color: '#f56c6c'
                  }
                ],
                onClick: (item: ButtonMoreItem) => buttonMoreClick(item, row)
              })
            ])
        }
      ]
    }
  })

  /** 打开新增 / 编辑弹窗 */
  const showDialog = (type: 'add' | 'edit', row?: BrandListItem) => {
    dialogType.value = type
    currentBrandData.value = row
    dialogVisible.value = true
  }

  /** 三点更多菜单点击处理 */
  const buttonMoreClick = (item: ButtonMoreItem, row: BrandListItem) => {
    if (item.key === 'edit') {
      showDialog('edit', row)
    } else if (item.key === 'delete') {
      deleteBrand(row)
    }
  }

  /** 弹窗提交：新增或更新 */
  const handleSubmit = async (data: Partial<BrandListItem>) => {
    try {
      if (dialogType.value === 'add') {
        await fetchCreateBrand(data)
        ElMessage.success('品牌新增成功')
      } else {
        await fetchUpdateBrand(currentBrandData.value!.id, data)
        ElMessage.success('品牌更新成功')
      }
      await refreshData()
      // 品牌信息变更后同步刷新全局品牌 store，左上角 logo 名称 / 图片立即更新
      await brandStore.refreshBrand()
      dialogVisible.value = false
    } catch {
      // 提交失败时保持弹窗打开，便于用户修正后重试
    }
  }

  /** 切换启用 / 停用状态 */
  const handleToggleStatus = async (row: BrandListItem, value: string | number | boolean) => {
    const enabled = value === true || value === 'true' || value === 1 || value === '1'
    try {
      await fetchUpdateBrand(row.id, { enabled })
      ElMessage.success(enabled ? '已启用' : '已停用')
      await refreshData()
      await brandStore.refreshBrand()
    } catch {
      // 错误提示已由 http 封装统一弹出
    }
  }

  /** 删除品牌 */
  const deleteBrand = (row: BrandListItem) => {
    ElMessageBox.confirm(`确定删除品牌「${row.name}」吗？此操作不可恢复！`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        await fetchDeleteBrand(row.id)
        ElMessage.success('删除成功')
        await refreshData()
        await brandStore.refreshBrand()
      })
      .catch(() => {
        // 用户取消
      })
  }
</script>

<style scoped lang="scss">
  .brand-logo-img {
    display: block;
    width: 100px;
    height: 40px;
    object-fit: contain;
  }

  .brand-logo-empty {
    color: var(--el-text-color-placeholder);
  }
</style>
