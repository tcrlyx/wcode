<template>
  <el-card class="product-card" shadow="never">

    <div class="product-row">
      <div class="product-select">
        <el-select :modelValue="modelValue" @update:modelValue="emit('update:modelValue', $event)" filterable
          placeholder="请选择品种" value-key="code" size="default" style="width: 100%" >
          <el-option v-for="opt in products" :key="opt.name" :label="`${opt.code} - ${opt.name} - ${opt.qty}`"
            :value="opt" />
        </el-select>
      </div>
      <div class="progress-container">
        <el-progress :text-inside="true" :stroke-width="16" :percentage="progress.percent" :format="() => progress.text"
          class="compact-progress" />
      </div>

    </div>
  </el-card>
</template>

<script setup>
import { ref,computed } from 'vue'
import { Search } from '@element-plus/icons-vue'
const props = defineProps({
  modelValue:{type: Object, required: false,default: () => ({qty: 0, items: []})},
  products: {type: Array, required: true } // v-model 用
})
const emit = defineEmits(['update:modelValue'])



const progress = computed(() => {
  const total = Number( props.modelValue.qty) || 0;
  const done  =  props.modelValue.items?.length || 0;
  const percent = total ? Math.round((done / total) * 100) : 0;
  return {
    percent,
    text: `${done} / ${total}`
  };
})



// 计算属性
const itemCount = computed(() => {
  return selectProduct.value?.items?.length || 0
})

const emptyText = computed(() => {
  return selectProduct.value ? '暂无数据' : '请先选择产品'
})

// const progressStatus = computed(() => {
//   const percent = progress.value.percent
//   if (percent < 30) return 'exception'
//   if (percent < 70) return ''
//   return 'success'
// })

</script>

<style scoped>
/* 产品选择和进度条同行 */
.product-card,
.barcode-card,
.table-card {
  background: white;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}

.product-row {
  display: flex;
  gap: 6px;
  padding: 6px;
}

.product-select {
  flex: 3;
}

.progress-container {
  flex:3;
  display: flex;
  align-items: center;
}

.compact-progress {
  width: 100%;
}
@media (max-width: 768px) {
  .product-select {
    flex: 3;
}
.product-row {
  flex-direction: column;
 

}
:deep(.compact-progress .el-progress-bar__innerText) {
 
  color: #000 !important;

}
}
</style>
