import { computed, watch ,ref} from 'vue'

// 你的两个工具函数保持不动
function validDate(input) {
  if (!/^[0-9*]{0,5}$/.test(input)) return false
  //判断年
  const currentYear = new Date().getFullYear() % 10
  const maxYear = 7 // 可换成读配置
  const a = Number(input[0])
  if ((currentYear - a + 10) % 10 > maxYear) return false
  //判断月
  if(input.length>1 && !/^[0-9*][01*][0-9*]{0,3}/.test(input)) return false
  function* expand(str) {
    if (!str.includes('*')) {
      yield str
      return
    }
    const idx = str.indexOf('*')
    for (let d = 0; d <= 9; d++) {
      yield* expand(str.slice(0, idx) + d + str.slice(idx + 1))
    }
  }
//* 可能被认为是次方，
  if(input.length <5) return true //当等于5位数才开始校验，避免一开始就报错
  for (const candidate of expand(input)) {
    const year = 2020 + Number(candidate[0])
    const month = Number(candidate.slice(1, 3))
    const day = Number(candidate.slice(3, 5))
    if (month < 1 || month > 12) continue
    const daysInMonth = [31, (year % 4 === 0 ? 29 : 28), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    if (day < 1 || day > daysInMonth[month - 1]) continue
    return true
  }
  return false
}
//件码，只允许数字和*
function validMid(s){
  return /^[0-9*]{0,9}$/.test(s)
}

function validLogic(s) {
  return /^([0-4*][\d*]?|50)$/.test(s) && s !== '00'
  return /^[0-4\*][\d*]?$/.test(s)
  return /^(?:[0-4]\d|5[0]|\d\*|\*[0-5]|\*\*)$/.test(s)
  
}



const seg= [
      {
        label: '日期',
        start: 0,
        end: 5,
        errorMsg: '日期码无效',
        valid: v => v === '' ||  validDate(v)
      },
      {
        label: '件码',
        start: 5,
        end: 14,
        errorMsg: '件码格式错误',
        valid: v => v === '' || validMid(v)
      },
      {
        label: '逻辑码',
        start: 14,
        end: 16,
        errorMsg: '逻辑码无效',
        valid: v =>v === '' || validLogic(v)
      }
]

export function useA16Valid1(code) {
  return computed(() => {
    const val = code.value || ''
    const segments = seg.map(item=> { 
      const value = val.slice(item.start, item.end)
      const state = item.valid(value)
      return {
        ...item,
        state,
        value 
      }
    })
  

    // 整体验证结果
    const valid = segments.every(s => s.state)
    return segments
    // return { segments, valid }
  })
}


export function useA16Valid(code) {
 
  const seg = ref([
    {
      label: '日期',
      start: 0,
      end: 5,
      errorMsg: '日期码无效',
      valid: v => v === '' || validDate(v),
      state: true
    },
    {
      label: '件码',
      start: 5,
      end: 14,
      errorMsg: '件码格式错误',
      valid: v => v === '' || validMid(v),
      state: true
    },
    {
      label: '逻辑码',
      start: 14,
      end: 16,
      errorMsg: '逻辑码无效',
      valid: v => v === '' || validLogic(v),
      state: true
    }
  ])
  


  seg.value.forEach((s, i) => {
  watch(
    () => code.value.slice(s.start, s.end),   // 依赖
    newVal => {                               // 回调
      s.value = newVal                        // 当前段数据
      s.state = s.valid(newVal)
      
    }
  )
})


   return seg
}