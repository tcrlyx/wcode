import cityData from '@/utils/citycode.js'
import { msgAlert } from '@/utils/fun.js'


/*
归属地匹配规则
1、只命中一个
2、命中多个，先提炼城市
  - 只有一个城市，返回
  - 多个城市，提炼省，
    - 只有一个返回
    - 多个建议全改为*
3、无命中
  - 匹配行政代码，
      - 1个结果，返回，顺道校验一下abb
      - 0个结果，代码写错，可以直接报错 「尝试从0<=>8,1<=>7,3<=>8 以及abb倒推行政代码」
      - 多个结果，尝试匹配abb，
          - 只有一个城市，返回
          - 多个城市，提炼省，
            - 只有一个返回
            - 多个建议全改为*


*/
/**
 * 获取城市信息
 * @param {string} code 行政代码
 * @param {function} onError 错误处理函数
 * @returns {object} 城市信息
 */
const getCityByAdcode=(code,onError=null)=>{
    // if(code.endsWith('*****')) return //万一abb也有唯一呢
    if(code==='*'.repeat(10)) return 
    const abbPattern=new RegExp(code.slice(0,4).replace(/\*/g,'.'),'i')//不区分大小写
    const city=code.slice(4,10)
    
    if (city==='*'.repeat(6)) return
    //多个结果
    const cityPattern=new RegExp(city.replace(/\*/g,'.'))
    //先匹配行政代码
    const matched=cityData.filter(c=>cityPattern.test(c.citycode))
    if(matched.length===0) {
      onError && onError("输入错误")
      msgAlert("输入错误")
    }
    const codeAbbMatch = matched.filter(m=>abbPattern.test(m.cityAbb))//厦门abb是纯数字，可能匹配不上
    if(codeAbbMatch.length===0) onError && onError("请检查前4位是否输错")//msgAlert('请检查前4位是否输错')
    if(matched.length===1) return matched[0]
    //多个结果
    
    const citySets = new Set();
    (codeAbbMatch.length ? codeAbbMatch : matched).forEach(c => citySets.add(c.citycode.slice(0, 4)));
    if(citySets.size===1){ //35058*
        return cityData.find(c => c.citycode === citySets.keys().next().value + "00")
    }
    //得到多个城市，尝试还原省份。
    const provSets = new Set()
    citySets.forEach(c => provSets.add(c.slice(0, 2)))
    if(provSets.size===1) return cityData.find(c => c.citycode === provSets.keys().next().value + "0000")
      msgAlert('涉及多个省份，无法还原省份') 
      return 
      throw new Error('涉及多个省份，无法还原省份')
   
}


export {
  getCityByAdcode,
}