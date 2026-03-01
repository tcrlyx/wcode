<template>
    <div style="flex: 1;">
        {{ gp}}
        <div style="font-size:30px;">{{ `${gp.A16.slice(0, 5)} - ${gp.A16.slice(5, 14)} - ${gp.A16.slice(14, 16)}` }}
        </div>
       
        <div style="display:flex;gap:0.5rem">
            <el-tag type="error">日期错误 </el-tag>
            <el-tag type="error">逻辑码错误 </el-tag>
            <el-tag type="error">不足16位 </el-tag>
        </div>
        <el-input style="width: 300px" maxlength="16" placeholder="前16位" show-word-limit type="text" v-model="gp.A16"
            @keydown.enter="code1Valid" ref="code1Ref" />
    </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  gp: {type: Object, required: true } // v-model 用
})

const code1Valid = () =>{
    console.log(1)
}
</script>

<style scoped>

</style>
