<template>
    <div>
   

    <div class="router">
        <el-card style="max-width: 480px" v-for="r in router">
            <router-link :to="r.url">{{ r.name }}</router-link>
        </el-card>
    </div>
   
    
    </div>
   
</template>

<script setup>
import { ref } from 'vue'
import { GenuineProduct ,msgAlert,Case,Product } from '@/utils/fun'

const router =ref([
  {url:'/case1',name:'案件'},
  {url:'/case',name:'喷码采集'},

])



</script>

<style scoped>
  .router {
    
    display: grid;
    grid-template-columns: 1fr 1fr 1fr 1fr;
    gap: 10px;
    padding: 2rem;
  }
  .el-card:hover{
    animation:glow 1.2s ease-in-out infinite;
  }
  @keyframes glow{
    0%,100%{ box-shadow:0 0 4px 1px #409eff; }
    50%{     box-shadow:0 0 12px 4px #409eff; }
  } 
</style>
