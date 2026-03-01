<template>
    <div>
        <BackButton></BackButton>
        <el-form   label-position="left">
            <el-form-item label="案件号">
                <el-input v-model="caseId" />
            </el-form-item>
            <el-form-item label="数据手动导入">
                <el-switch v-model="form.dataFromCsv" />
            </el-form-item>

            <el-form-item label="粘贴数据" v-if="form.dataFromCsv">
                <el-input v-model="caseData" type="textarea" :rows="10" />
            </el-form-item>
            <el-button type="primary" @click="getData">提取</el-button>
            
        </el-form>
        
  
        <el-table :data="caseTable" stripe style="width: 100%">
            <el-table-column v-for="key in tableKey" v-bind="key" />
            <el-table-column fixed="right" label="Operations" min-width="120">
                <template #default="scope">
                    <el-button link type="primary" size="small" @click.prevent="deleteRow(scope.$index)">
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </el-table>
        案件管理界面
        和谐城市

    </div>
</template>

<script setup >
import { ref ,onMounted,reactive} from 'vue'
import { storage } from '@/utils/storage.js'

//组件
import BackButton from '@/components/BackButton.vue'

import { tr } from 'element-plus/es/locales.mjs'




const form = reactive({
  name: '',
  region: '',
  date1: '',
  date2: '',
  delivery: false,
  type: [],
  resource: '',
  desc: '',
  dataFromCsv:true
})


//处理导入数据
const caseId = ref('jj001')
const caseData = ref('')
const caseTable = ref([])
const getData = async () => {
    if(!form.dataFromCsv){
        chrome.tabs.create({ url: 'https://baidu.com' })
    }
    //还没处理真假烟
    const lines = caseData.value.trim().split(/\r?\n/).map(l => l.split('\t'));
    console.log(lines[0])
    //判断是否含表头
    const hasHead = lines[0].every(cell => /[\u4e00-\u9fa5]/.test(cell.trim()))
    console.log(hasHead)
    if (hasHead) lines.shift()
    //判断哪一列是条形码
    const codeCol = lines[lines.length - 1].findIndex(cell => /^[0-9]{13}$/.test(cell.trim()))
    const nameCol = lines[lines.length - 1].findIndex(cell => /[\u4e00-\u9fa5]/.test(cell.trim()))
    const qtyCol = lines[lines.length - 1].findIndex(cell => /^\d{1,5}(\.\d{1,2})?$/.test(cell.trim()))
    const isTrueCol = lines[lines.length - 1].findIndex(cell => /^(是|否|真烟|假烟)$/.test(cell.trim()))
    if (codeCol === -1 || qtyCol === -1) return false //找不到报错
    caseTable.value = lines.map(cell => ({ code: cell[codeCol],name: cell[nameCol],qty: cell[qtyCol], isTrue: cell[isTrueCol] }))
    await dataSave()

}
//表格

const tableKey = ref([
    { prop: 'code', label: '条形码' },
    { prop: 'name', label: '品名' },
    { prop: 'qty', label: '数量' },
    { prop: 'isTrue', label: '是否真烟' },
])


const dataSave = async () => {


  await storage.set(caseId.value, caseTable.value)
}

onMounted(async () => {
    
    caseTable.value = await storage.get(caseId.value) || []
    console.log(typeof caseTable.value)
})
</script>

<style scoped>

</style>