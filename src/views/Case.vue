<template>
  <div class="container">
    <!-- 头部信息 -->
    <!-- <BackButton></BackButton> -->

    <!-- 主内容区 -->
    <div class="main-content">

      <SelectProduct v-model="selectProduct" :products="products" v-if="selectProduct"></SelectProduct>

      <!-- 条码输入区域 -->

      <div class="barcode-section">
        <!-- 前16位 -->
        <el-card class="barcode-card" shadow="never">
          <div class="compact-card-header">
            <span class="card-title">前16位条码</span>
          </div>

          <!-- 条码分段显示 -->
          <div class="segments-container">
            <SegBox v-for="(seg, idx) in segments" :key="idx" :segment="seg"></SegBox>
          </div>
          <!-- 输入框  @keydown.enter="onEnterA" @compositionend="onCompositionEndA" @blur="onCompositionEndA"-->
          <div class="input-section">
            <el-form-item prop="A16">
              <form @submit.prevent="code1Valid">
                <el-input v-model="A16" :disabled="!canInput" :placeholder="placeholderText" maxlength="16"
                  size="default" ref="code1Ref" :class="{ 'input-error': input1Error }" @input="input1Error = false">

                  <template #prepend>
                    <span class="input-label">条码</span>
                  </template>
                  <template #append>
                    <span class="char-count">{{ A16.length }}/16</span>
                  </template>
                </el-input>
              </form>

            </el-form-item>
          </div>
        </el-card>

        <!-- 后16位 -->
        <el-card class="barcode-card" shadow="never">
          <div class="compact-card-header">
            <span class="card-title">后16位条码</span>
            <el-checkbox label="开启联想" size="large"
              style="position:absolute; right:0; top:50%; transform:translateY(-50%);" />
          </div>

          <div class="segments-container">
            <SegBox v-for="(seg, idx) in segmentsB16" :key="idx" :segment="seg" :idx="idx"></SegBox>
          </div>
          <!-- 输入框 @keydown.enter="onEnterB" @compositionend="onCompositionEndB" @blur="onCompositionEndB" -->
          <div class="input-section">
            <form @submit.prevent="addItem">
              <el-input v-model="B16" :disabled="!canInput" :placeholder="placeholderText" maxlength="16" size="default"
                ref="code2Ref" :class="{ 'input-error': input2Error }" @input="input2Error = false">
                <template #prepend>
                  <span class="input-label">条码</span>
                </template>
                <template #append>
                  <span class="char-count">{{ B16.length }}/16</span>
                </template>
              </el-input>
            </form>

          </div>
        </el-card>
      </div>


      <Gtable v-if="selectProduct" :selectProduct="selectProduct" :products="products" @delete="handleDelete">
        <template #batchAdd>
          <span class="batch-add">批量添加：</span>
          <el-input-number v-model="batchQty" size="small" />
          <el-button type="primary" size="small" :icon="CirclePlusFilled" @click="batchAddItem">
            添加{{ batchQty }}条无码
          </el-button>
        </template>
      </Gtable>



    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted, nextTick, watchEffect, reactive } from 'vue'
import { Case, Product, GenuineProduct } from '@/utils/fun'
import { storage } from '@/utils/storage'
import { pidCreate } from '@/utils/pidCreate'
import { CirclePlusFilled } from '@element-plus/icons-vue'
//组件

import SelectProduct from '@/components/SelectProduct.vue'
import BackButton from '@/components/BackButton.vue'
import Gtable from '@/components/Gtable.vue'
import SegBox from '@/components/SegmentBox.vue'
// import { compileScript } from 'vue/compiler-sfc'
import { useA16Valid } from '@/composables/useA16Valid.js'
import { useB16Valid } from '@/composables/useB16Valid.js'
//导入测试数据
import testData from '@/utils/testData.json'

const caseId = ref('jj001')
const products = ref([])
const selectProduct = ref(null)
const caseObj = ref(null)
const code1Ref = ref(null)
const code2Ref = ref(null)

const A16 = ref('')
const B16 = ref('')
//获取32位数据 
const segments = useA16Valid(A16)
const { segments: segmentsB16, cityRef } = useB16Valid(B16)


const canInput = computed(() => {
  const p = selectProduct.value
  return p && !p.itemsIsDone   // 有未采集就可以输
})
const placeholderText = computed(() =>
  canInput.value ? '请输入16位条码' : '已采集完'
)
watch([selectProduct, () => selectProduct.items], () => {
  A16.value = ''
  B16.value = ''
  nextTick(() => canInput.value && code1Ref.value?.focus())
}, { immediate: true, deep: true })


onMounted(async () => {
  //获取数据
  const caseData = await storage.get(caseId.value)
  if (!caseData) console.log('无此数据')
  const finalData = caseData || testData
  caseObj.value = Case.fromJSON({ caseId: caseId.value, items: finalData })
  products.value = caseObj.value.items
  selectProduct.value = products.value[0]
})


const input1Error = ref(false)
const input2Error = ref(false)
const isLength15 = (val) => val.value.length === 15 && !val.val.includes('*')
const onEnterA = (e) => {
  if (e && e.isComposing) return
  code1Valid()

}
const onCompositionEndA = () => {
  nextTick(() => {
    if (A16.value.length > 0) code1Valid()
  })
}

const code1Valid = () => {

  if (!segments.value.every(s => s.state) || isLength15(A16)) {
    input1Error.value = true
    return false
  }
  A16.value = A16.value.padEnd(16, '*');
  code2Ref.value.focus()

}
const onEnterB = (e) => {
  if (e && e.isComposing) return
  addItem()
}
const onCompositionEndB = () => {
  nextTick(() => {
    if (B16.value.length > 0) addItem()
  })
}
const addItem = () => {
  if (!segmentsB16.value.every(s => s.state) || isLength15(B16)) {
    input2Error.value = true
    return false
  }
  code1Valid()//再检测一下前16位
  if (B16.value.length === 16) {
    const item = {
      pid: pidCreate(),
      code: selectProduct.value.code,
      A16: A16.value,
      B16: B16.value,
      city: cityRef.value.city || '未知',
      citycode: cityRef.value.citycode || '',
    }
    selectProduct.value.addItem(item)
    console.log('提交')
    storage.set(caseId.value, caseObj.value)

    return
  }
  B16.value = B16.value.padEnd(16, '*');

}
const batchQty = ref(1)
const batchAddItem = () => {
  for (let i = 0; i < batchQty.value; i++) {
    selectProduct.value.items.push({
      pid: pidCreate(),
      code: selectProduct.value.code,
      A16: '****************',
      B16: '****************',
      city: '未知',
      citycode: '',
    })
  }
  storage.set(caseId.value, caseObj.value)
}
const handleDelete = ({ row }) => {
  //全选的时候，得隐藏删除，否则删不到，就得把case得所有items全flatMap出来
  // selectProduct.value.items.find(i)
  console.log(row)
  const idx = selectProduct.value.items.findIndex(e => e === row)
  if (idx > -1) selectProduct.value.items.splice(idx, 1)
  storage.set(caseId.value, caseObj.value)
}

</script>

<style scoped>
html, body  {
    position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  margin: 0;
  padding: 0;
  -webkit-overflow-scrolling: none;
}
/* 默认是 0，提醒文字加大就右移 */
:deep(.el-form-item__error) {
  left: 40px !important;
}

:deep(.el-card__body) {
  padding: 6px 20px;
}

:deep(.el-card__footer) {
  padding: 6px 20px;
  border: none;
}

:deep(.el-progress-bar__innerText) {
  line-height: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.container {
  padding: 12px;
  max-width: 1800px;
  /* margin: 0 auto; */

  background-color: #f5f7fa;
  /* background-color: #f56c6c; */
}





.main-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.product-card,
.barcode-card,
.table-card {
  background: white;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}


/* 条码区域 - 紧凑布局 */
.barcode-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.barcode-card {
  height: 100%;
  display: flex;
  flex-direction: column;

}

.compact-card-header {
  /* padding: 8px 0 6px 0; */
  font-weight: 600;
  font-size: 15px;
  color: #303133;
  margin-bottom: 6px;
  position: relative
}

/* 分段显示 - 更紧凑 */
.segments-container {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 6px;
}





/* 输入区域 */
.input-section {
  margin-top: 8px;

}

.input-label {
  color: #606266;
  font-size: 13px;
  font-weight: 500;
}

.char-count {
  color: #909399;
  font-size: 11px;
  min-width: 36px;
}

.input-error :deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px #f56c6c inset;
}

@media (max-width: 768px) {
  .barcode-section {
    grid-template-columns: 1fr;
    /* 改为一列，一行一个 */

  }

  .batch-add {
    font-size: 13px;
  }
}
</style>