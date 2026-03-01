<template>
  <div>
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="batchAdd"> 
            <slot name="batchAdd" ></slot>
          </div>
       <div class="compact-table-header">
          <div class="table-actions">
            <span>已采集数据</span>
          </div>
          
          <div class="table-actions">
            <el-tag type="info" size="small">
              共 {{ tableData.length }} 条记录
            </el-tag>

            <el-button type="primary" size="small" :icon="Upload" @click="refreshTable">
              上传
            </el-button>
            <el-switch v-model="isAll" class="ml-2" inline-prompt
              style="--el-switch-on-color: #13ce66; --el-switch-off-color: #409EFF" active-text="展示所有"
              inactive-text="当前品种" />
            <el-button type="primary" size="small" :icon="Refresh" @click="exportData">
              导出
            </el-button>
          </div>
          
        </div>
        
      </template>
      <el-table :data="tableData" stripe height="150" style="width: 100%" v-loading="tableLoading"
       ref="tableRef"  empty-text="还未采集" class="compact-table" size="small">
      
        <el-table-column v-for="key in tableKey" v-bind="key" :key="key.prop" />
        <el-table-column fixed="right" label="操作" width="70" :align="'center'">
          <template #default="scope">
            <el-button v-if="!isAll" type="danger" :icon="Delete" circle size="small" @click="$emit('delete', {row: scope.row })" />
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref,computed,watch,nextTick } from 'vue'
import { Refresh, Delete, Download, Upload} from '@element-plus/icons-vue'
import { toCsv } from '@/utils/toCsv'

const props = defineProps({
  selectProduct: Object,
  products: Array
})
const tableData = computed(() => isAll.value ? props.products.flatMap(item => item.items) : props.selectProduct?.items)

const isAll = ref(false)

const emptyText = ref('')
const tableLoading = ref(false)

const tableKey = [
  { prop: 'code', label: '条形码' },
  { prop: 'A16', label: '前16位' },
  { prop: 'B16', label: '后16位' },
  { prop: 'city', label: '城市' },
]
const refreshTable = () => {
  tableLoading.value = true
  setTimeout(() => {
    tableLoading.value = false
  }, 500)
}

const exportData = () => {
 
  toCsv(tableData.value,tableKey.map(i=>i.prop))
  console.log('导出数据')
}
const deleteRow = (index) => {
  props.selectProduct.items.splice(index, 1)
  console.log('删除行:', index)
}

// 自动滚动相关
const tableRef = ref(null)

function scrollToBottom() {
  const el = tableRef.value?.$el || tableRef.value
  if (!el) return
  // 常见 Element Plus 表格内部滚动容器名
  const selectors = [
      '.el-scrollbar__wrap',
    '.el-table__body-wrapper',
    '.el-scrollbar__view',
    '.el-table__body',
    'tbody'
  ]
  let container = null
  for (const s of selectors) {
    container = el.querySelector?.(s)
    if (container) break
  }
  // 回退到查找第一个可滚动父容器
  if (!container) {
    let p = el
    while (p && p !== document.body) {
      if (p.scrollHeight > p.clientHeight) {
        container = p
        break
      }
      p = p.parentElement
    }
  }
  if (container) {
    container.scrollTop = container.scrollHeight
  }
}

// 监听长度变化（能捕获 push）
watch(() => tableData.value?.length ?? 0, async (newLen, oldLen) => {
  if (newLen > (oldLen ?? 0)) {
    await nextTick()
    scrollToBottom()
  }
})

</script>

<style scoped>
/* 表格区域 */
.table-card {
  background: white;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}

.compact-table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  font-size: 15px;
  /* padding: 3px; */
}

.table-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.compact-table {
  margin-top: 0;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;

}

.compact-pagination {
  margin: 0;
}


@media (max-width: 768px) {
  .table-actions span{
    font-size: 10px;
  }
  .el-card__header {
    padding: 10px;
  }
}
</style>
