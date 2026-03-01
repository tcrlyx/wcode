<template>
    <div class="case-management-container">
        <!-- 顶部标题和操作区 -->
        <div class="page-header">
            <BackButton class="back-btn"></BackButton>
            <div class="header-content">
                <h1 class="page-title">案件管理</h1>
                
            </div>
        </div>
        
        <el-button type="primary" @click="showFun">按钮</el-button>
        <!-- 主内容区 -->
        <div class="main-content">
            <!-- 左侧数据输入卡片 -->
            <el-card class="input-card" shadow="hover" v-if="show">
                <template #header>
                    <div class="card-header">
                        <h2><i class="el-icon-upload"></i> 数据输入</h2>
                        <el-tag type="info" size="small">案件录入</el-tag>
                    </div>
                </template>

                <el-form label-position="top" class="data-form">
                    <el-form-item label="案件号" class="form-item-caseid">
                        <el-input v-model="caseId" placeholder="请输入案件编号" size="large" clearable>
                            <template #prefix>
                                <i class="el-icon-document"></i>
                            </template>
                        </el-input>
                        <div class="form-tip">请填写唯一案件标识号</div>
                    </el-form-item>

                    <el-form-item label="数据来源" class="form-item-source">
                        <div class="source-switch-container">
                            <el-switch v-model="form.dataFromCsv" active-text="手动导入" inactive-text="系统录入" inline-prompt
                                active-color="#409EFF" />
                            <el-tooltip content="开启后可通过粘贴CSV/TXT格式数据导入" placement="top">
                                <i class="el-icon-info info-icon"></i>
                            </el-tooltip>
                        </div>
                    </el-form-item>

                    <el-form-item label="粘贴数据" v-if="form.dataFromCsv" class="form-item-textarea">
                        <el-input v-model="caseData" type="textarea" :rows="8" placeholder="请粘贴CSV格式或制表符分隔的数据..."
                            resize="none" class="data-textarea" />
                        <div class="form-tip">
                            支持格式: CSV, TXT, Excel复制数据
                            <el-link type="primary" :underline="false" class="format-example-link">查看示例</el-link>
                        </div>
                    </el-form-item>

                    <div class="form-actions">
                        <el-button type="primary" size="large" @click="getData" class="extract-btn">
                            <i class="el-icon-collection"></i> 提取数据
                        </el-button>
                        <el-button size="large" class="clear-btn">
                            <i class="el-icon-delete"></i> 清空
                        </el-button>
                    </div>
                </el-form>
            </el-card>

            <!-- 右侧数据展示卡片 -->
            <el-card class="table-card" shadow="hover">
                <template #header>
                    <div class="card-header">
                        <h2><i class="el-icon-s-data"></i> 案件数据</h2>
                        <div class="card-actions">
                            <el-button type="success" size="small" plain>
                                 喷码管理
                            </el-button>
                            <el-button type="success" size="small" plain>
                                 核价
                            </el-button>
                            <el-button type="success" size="small" plain>
                                 导出
                            </el-button>
                            <el-button type="info" size="small" plain>
                                <i class="el-icon-printer"></i> 打印
                            </el-button>
                        </div>
                    </div>
                </template>

                <div class="table-container">
                    <el-table :data="caseTable" stripe style="width: 100%" border height="400" class="data-table">
                        <el-table-column v-for="key in tableKey" v-bind="key" :key="key.prop" />
                        <el-table-column fixed="right" label="操作" width="100" align="center">
                            <template #default="scope">
                                <el-button link type="danger" size="small" @click.prevent="deleteRow(scope.$index)"
                                    class="delete-btn">
                                    <i class="el-icon-delete"></i> 删除
                                </el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                </div>

                <div class="table-footer">
                    <div class="summary-info">
                        <span class="data-total">共 {{ caseTable.length }} 条记录</span>
                        <el-divider direction="vertical" />
                        <span class="last-update">最后更新: 今天 14:30</span>
                    </div>
                    <el-pagination small layout="prev, pager, next" :total="caseTable.length" :page-size="10"
                        class="table-pagination" />
                </div>
            </el-card>
        </div>

        <!-- 底部提示信息 -->
        <!-- <div class="page-footer">
      <div class="footer-content">
        <div class="system-info">
          <i class="el-icon-warning-outline"></i>
          <span>。</span>
        </div>
        <div class="support-info">
          <span></span>
          <el-divider direction="vertical" />
          <span>服务热线: 12345</span>
        </div>
      </div>
    </div> -->
    </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { storage } from '@/utils/storage.js'

//组件
import BackButton from '@/components/BackButton.vue'
import { Download } from '@element-plus/icons-vue'
import { tr } from 'element-plus/es/locales.mjs'

const show = ref(true)
const showFun =()=> { 
    show.value = !show.value
}


const form = reactive({
    name: '',
    region: '',
    date1: '',
    date2: '',
    delivery: false,
    type: [],
    resource: '',
    desc: '',
    dataFromCsv: true
})


//处理导入数据
const caseId = ref('jj001')
const caseData = ref('')
const caseTable = ref([])
const getData = async () => {
    if (!form.dataFromCsv) {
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
    caseTable.value = lines.map(cell => ({ code: cell[codeCol], name: cell[nameCol], qty: cell[qtyCol], isTrue: cell[isTrueCol] }))
    await dataSave()

}
//表格

const tableKey = ref([
    { prop: 'code', label: '条形码' },
    { prop: 'name', label: '品名' },
    { prop: 'qty', label: '数量' },
    { prop: 'isTrue', label: '是否真烟' },
    { prop: 'isTrue', label: '涉案价格' },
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
.case-management-container {
    padding: 20px;
    background-color: #f5f7fa;
    /* min-height: 100vh; */
    /* font-family: 'Helvetica Neue', Arial, sans-serif; */
}

/* 顶部标题区域 */
.page-header {
    display: flex;
    align-items: center;
    margin-bottom: 24px;
}

.back-btn {
    margin-right: 16px;
}

.header-content {
    flex: 1;
}

.page-title {
    font-size: 24px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 8px 0;
}

.header-subtitle {
    display: flex;
    align-items: center;
    gap: 16px;
}

.city-tag {
    background: linear-gradient(135deg, #409EFF, #67C23A);
    color: white;
    padding: 4px 12px;
    border-radius: 16px;
    font-size: 14px;
    font-weight: 500;
}

.case-count {
    color: #606266;
    font-size: 14px;
}

/* 主内容区 */
.main-content {
    display: flex;
    gap: 24px;
    margin-bottom: 24px;

}

@media (max-width: 1200px) {
    .main-content {
        flex-direction: column;
    }
}

.input-card,
.table-card {
    border-radius: 12px;
    border: none;
}

.input-card {
    flex: 0 0 400px;
}

.table-card {
    flex: 1;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.card-header h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 18px;
    color: #303133;
    margin: 0;
}

.card-header .el-icon-upload,
.card-header .el-icon-s-data {
    font-size: 20px;
    color: #409EFF;
}

/* 表单样式 */
.data-form {
    padding: 8px 4px;
}

.form-item-caseid,
.form-item-source,
.form-item-textarea {
    margin-bottom: 24px;
}

:deep(.el-form-item__label) {
    font-weight: 600;
    color: #606266;
    padding-bottom: 8px;
    font-size: 14px;
}

.source-switch-container {
    display: flex;
    align-items: center;
    gap: 8px;
}

.info-icon {
    color: #909399;
    cursor: pointer;
    font-size: 16px;
}

.data-textarea {
    font-family: monospace;
    font-size: 13px;
}

.form-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 6px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.format-example-link {
    font-size: 12px;
}

/* 按钮区域 */
.form-actions {
    display: flex;
    gap: 12px;
    margin-top: 32px;
}

.extract-btn {
    flex: 1;
    background: linear-gradient(135deg, #409EFF, #66b1ff);
    border: none;
    border-radius: 8px;
    padding: 12px 20px;
    font-weight: 500;
}

.clear-btn {
    flex: 0.5;
    border-radius: 8px;
    padding: 12px 20px;
}

/* 表格区域 */
.table-container {
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #ebeef5;
}

.data-table {
    border-radius: 8px;
}

.delete-btn {
    color: #f56c6c;
}

.delete-btn:hover {
    color: #f78989;
}

/* 表格底部 */
.table-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 20px;
}

.summary-info {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #909399;
    font-size: 14px;
}

:deep(.table-pagination .el-pager li) {
    border-radius: 4px;
}

/* 页面底部 */
.page-footer {
    margin-top: 24px;
    padding: 16px 20px;
    background-color: white;
    border-radius: 12px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.footer-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.system-info {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #e6a23c;
    font-size: 14px;
}

.system-info .el-icon-warning-outline {
    font-size: 16px;
}

.support-info {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #909399;
    font-size: 13px;
}

/* 悬停效果 */
.input-card:hover,
.table-card:hover {
    transform: translateY(-2px);
    transition: transform 0.3s ease;
}

/* 响应式调整 */
@media (max-width: 768px) {
    .footer-content {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
    }

    .form-actions {
        flex-direction: column;
    }

    .table-footer {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
    }
}
</style>
