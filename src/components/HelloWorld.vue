

<template>  
  <h1>{{ msg }}</h1>


  <div class="card">
    <button type="button" @click="count++">count is {{ count }}</button>
    <button @click="myfetch">网络请求</button>
    输入<input type="text" maxlength="16" placeholder="请输入代码"  @blur="onBlur" v-model="text">
  </div>


</template>

<script setup>
  import { ref } from 'vue'

  defineProps({
    msg: String,
  })

  const count = ref(0)
  const myfetch = ()=>{
    fetch("http://127.0.0.1:8000/?id=1000")
  }
  const text=ref('')
  const onBlur=()=>{
    if (text.value.length > 0 && text.value.length < 16) {
      text.value += '*'.repeat(16 - text.value.length)
    }
  }

 



</script>

<style scoped>
  .read-the-docs {
    color: #888;
  }
</style>
