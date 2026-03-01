<template>
    <el-page-header @back="goBack" class="header">
      <template #content>
        <div class="header-content">
          <span class="case-title">案件号: {{ caseId }}</span>
          <el-tag type="info" size="small">进行中</el-tag>
        </div>
      </template>
      <!-- <template #extra>
        <el-button-group>
          <el-button type="primary" size="small" @click="saveData">上传</el-button>
          <el-button type="danger" size="small" :plain="true" @click="showError">提示</el-button>
        </el-button-group>
      </template> -->
    </el-page-header>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const caseId = ref('20260001')
const goBack = () => {
  router.back()  
}

const saveData = () => {
  console.log('保存数据')
}

const showError = () => {
  console.log('显示错误提示')
}

</script>

<style scoped>
.header {
  margin-bottom: 8px;
  background: white;
  padding: 12px 16px;
  border-radius: 6px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}
.header-content {
  display: flex;
  align-items: center;
  gap: 8px;
}
.case-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}
</style>
