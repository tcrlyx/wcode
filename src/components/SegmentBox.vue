<template>
    <div class="segment-box"
        :class="{ 'segment-error': !segment.state }">
        <div class="segment-label">
            <span class="segment-title">{{ segment.label }}</span>

        </div>
        <div class="segment-value">
            {{ segment.value || '--' }}
        </div>
        <div v-if="!segment.state"  class="segment-error-hint">
            <el-tag type="danger" size="small" effect="plain" class="segment-error-tag">
                {{ segment.errorMsg }}
            </el-tag>
        </div>
         <div v-if="segment.state && idx===1"  class="segment-error-hint">
            <el-tag size="small" type="info" class="city-tag-mini">
                {{ segment.errorMsg }}
            </el-tag>
        </div>
    </div>
</template>

<script setup >
import { ref,onMounted, watch} from 'vue'
const props = defineProps({
    segment: Object,
    idx:Number
})
//性能问题，当segments发生变化，三个框全部变


</script>

<style scoped>
.segment-box {
  flex: 1;
  position: relative;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: white;
  /* padding: 2px; */
  min-height: 70px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.segment-box.segment-error {
  border-color: #f56c6c;
  background: linear-gradient(135deg, #fff5f5 0%, #fef0f0 100%);
  /* animation: pulse 1.5s infinite; */
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(245, 108, 108, 0.2); }
  70% { box-shadow: 0 0 0 3px rgba(245, 108, 108, 0); }
  100% { box-shadow: 0 0 0 0 rgba(245, 108, 108, 0); }
}
.segment-label {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 4px;
}
.segment-title {
  font-size: 12px;
  font-weight: 600;
  color: #606266;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}



.segment-value {
  font-family: 'Courier New', monospace;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin: 2px 0;
  text-align: center;
  min-height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}
.segment-box.segment-error .segment-value {
  color: #f56c6c;
}

.segment-error-hint {
  position: absolute;
  bottom: 1px;
  left: 50%;
  transform: translateX(-50%);
}

.segment-error-tag {
  font-size: 9px;
  padding: 2px 4px;
  height: auto;
  white-space: nowrap;
  border-radius: 8px;
}
.city-tag-mini {
  font-size: 9px;
  padding: 1px 4px;
  height: auto;
  border-radius: 8px;
}
</style>