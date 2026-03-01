/**
 * 输入码校验
 * @param code 16位
 * @returns {errMsg, valid}
 */
//将匹配的城市缓存起来，优先匹配
import cityData from '@/utils/citycode.js'
import { ref, watch, computed,watchEffect } from 'vue'

/**
 * 获取城市信息
 * @param {string} code 行政代码
 * @param {function} 
 * @returns {object} {citycode,city,cityAbb}
 */
const getCityByAdcode = (code) => {
  const res = {
    cityobj: {},
    errorMsg:"",
    abbState:true
  }
  console.log('调用匹配城市')
  const fun = (code) => { 
     if(code.length<4) return
      // if(code.endsWith('*****')) return //万一abb也有唯一呢
    if (code === '*'.repeat(10)) return 
    const city = code.slice(4, 10)
    const abb = code.slice(0, 4)
    if (city === '*'.repeat(6)) return
    const abbPattern = new RegExp(abb.replace(/\*/g, '.'), 'i')//不区分大小写
    const cityPattern = new RegExp(city.replace(/\*/g, '.'))
    //先匹配行政代码
    const matched = cityData.filter(c => cityPattern.test(c.citycode))
    if (matched.length === 0) {
      res.errorMsg = "行政代码错误" 
      return
    } 
    const codeAbbMatch = /\d/.test(abb) ? matched :matched.filter(m => abbPattern.test(m.cityAbb))//数字的不匹配
    if (codeAbbMatch.length === 0) res.abbState = false
    if (codeAbbMatch.length === 1){
      res.cityobj= codeAbbMatch[0]
      return 
    }
    if (matched.length === 1) {
      res.cityobj= matched[0]
      return 
    }
    console.log('多个结果',codeAbbMatch,matched)
    //多个结果qzyc3*0582返回泉州市
    const citySets = new Set();
    (codeAbbMatch.length ? codeAbbMatch : matched).forEach(c => citySets.add(c.citycode.slice(0, 4)));
    if (citySets.size === 1) { //35058*
      const cityset = cityData.find(c => c.citycode === citySets.keys().next().value + "00")
      res.cityobj = cityset
      return
    }
    //得到多个城市，尝试还原省份。
    const provSets = new Set()
    citySets.forEach(c => provSets.add(c.slice(0, 2)))
    if (provSets.size === 1) {
      const proset = cityData.find(c => c.citycode === provSets.keys().next().value + "0000")
      res.cityobj = proset
      return
    }
    res.errorMsg = "无法命中，建议打*"
  }
  fun(code)
  return res
 

}





//零售代码校验
const validRetail = (s) => s === '' || /^[\d*]{0,6}$/.test(s)




export function useB16Valid1(code) {
  let last10 = ''      // 上一次真正查过的 10 位
  const cityRef = ref('')
  return computed(() => {
    const val = code.value || ''
    const segments = seg.map(item => ({
      ...item,
      value: val.slice(item.start, item.end),
      state: true   // 默认给 true，后面再修正
    }))

    /* 2. 零售代码验证 */
    const retailCode = val.slice(10, 16)
    segments[2].state = validRetail(retailCode)

    /* 3. 行政代码验证 + 错误回调 */
    const cur10 = val.slice(0, 10)
    if(cur10.length > 4 && cur10 !== last10){
      last10 = cur10
      const city = getCityByAdcode(val.slice(0, 10), err => {
          segments[err.index].state = false
          segments[err.index].errorMsg = err.errorMsg
      })
      if (city) {
        cityRef.value = city.city
        segments[1].errorMsg = city.city
      }
    }
   
    

    return segments
  })
}











export function useB16Valid(code) {
         // 响应式
  const cityRef = ref('')
  
  const segments = ref([
  {
    label: '简写',
    errorMsg: '简写码可能有误',
    state: true,
    start: 0,
    end: 4

  },
  {
    label: '行政代码',
    errorMsg: '',
    state: true,
    start: 4,
    end: 10
  },
  {
    label: '零售代码',
    errorMsg: '零售代码无效',
    state: true,
    start: 10,
    end: 16
  }
])

  // last10 变化才获取城市
  watch(()=>code.value.slice(0,10), new10 => {
    
    const city = getCityByAdcode(new10)
    cityRef.value = city.cityobj
    segments.value[0] = {
      ...segments.value[0],
      value:new10.slice(0,4),
      state :city.abbState
    }

    segments.value[1] = {
      ...segments.value[1],
      value:new10.slice(4,10),
      errorMsg : city.errorMsg? city.errorMsg : city.cityobj?.city,
      state :city.errorMsg ? false : true
    }
  
    
  })
  watch(()=>code.value.slice(10,16), new16 => { 
    segments.value[2].state = validRetail(new16)
    segments.value[2].value = new16
  })
 
// city: readonly(cityRef)
  return {
    segments,
    cityRef
  }
}


 
