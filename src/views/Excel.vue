<template>
  <div class="container">
    <el-row :gutter="20">
      
      <el-col :span="6">
        <el-upload ref="uploadRef" :auto-upload="false" :show-file-list="false" accept=".xlsx,.xls"
          :on-change="handleFileChange">
          <el-button type="success" :icon="Upload">导入Excel</el-button>
        </el-upload>
      </el-col>
      <el-col :span="6">
        <el-button type="primary"
           :icon="Search"
           :loading="running"  
           @click="search">
        归属地
      </el-button>
      </el-col>
      <el-col :span="6">
        <el-button type="primary" @click="download" :icon="Download">
          导出Excel
        </el-button>
      </el-col>
    </el-row>

    <!-- <el-table :data="tableData" style="width: 100%; margin-top: 20px" border stripe>

      <el-table-column v-for="(col, idx) in columns" :key="idx" v-bind="col" />

    </el-table> -->
    <el-table-v2
      :columns="v2Columns"
      :data="tableData"
      ref="tableRef"
      :width="800"
      :height="400"
      style="margin-top: 20px"
      
    />
  </div>
</template>

<script setup>
import { ref ,nextTick} from 'vue'
import * as XLSX from 'xlsx'
import { ElMessage } from 'element-plus'
import { Download , Search,Upload} from '@element-plus/icons-vue'
import getCityByAdcode from '../composables/excel/getCode'

const tableData = ref([])
// const columns = ref([
//   { type: 'index', label: '序号' },
//   { prop: 'code', label: '条形码' },
//   { prop: 'name', label: '品名' },
//   { prop: 'A16', label: 'A16' },
//   { prop: 'B16', label: 'B16' },
//   { prop: 'city', label: '地区' }
// ])
const v2Columns = [
  { key: 'index',  dataKey: 'index',  title: '序号', minWidth: 80},
  { key: 'code',   dataKey: 'code',   title: '条形码', minWidth: 150},
  { key: 'name',   dataKey: 'name',   title: '品名', minWidth: 150 },
  { key: 'A16',    dataKey: 'A16',    title: 'A16' , minWidth: 150},
  { key: 'B16',    dataKey: 'B16',    title: 'B16' , minWidth: 150},
  { key: 'city',   dataKey: 'city',   title: '地区', minWidth: 150 }
]
const handleFileChange = (file) => {
  const rawFile = file.raw
  if (!rawFile) return

  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result)
      const workbook = XLSX.read(data, { type: 'array' })

      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]

      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })

      if (jsonData.length === 0) {
        ElMessage.warning('Excel文件为空')
        return
      }

      // 第一行是表头，数据从第二行开始
      const rows = jsonData.slice(1)
      const mappedData = rows.map((row, index) => ({
        id: Date.now() + index,
        code: row[0] || '',
        name: row[1] || null,
        A16: row[2] || '',
        B16: row[3] || '',
        city: ''
      }))

      tableData.value.push(...mappedData)
      ElMessage.success(`成功导入 ${mappedData.length} 条数据`)
    } catch (error) {
      console.error('Excel解析错误:', error)
      ElMessage.error('Excel文件解析失败')
    }
  }

  reader.readAsArrayBuffer(rawFile)
}


const running = ref(false)

const search =  () => {
  running.value = true
  if (!tableData.value.length) return
  running.value = true
  tableData.value = tableData.value.map(row => {
    row.city = getCityByAdcode(row.B16)?.cityobj?.city || '未知'
    return row
  })
  running.value = false

}

const download = () => {
  const ws = XLSX.utils.json_to_sheet(tableData.value)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  XLSX.writeFile(wb, 'tableData.xlsx')
}
</script>