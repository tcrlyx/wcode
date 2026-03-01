import { getCityByAdcode } from '@/utils/cityCodeMatch.js';

//定义弹窗交互
const msgAlert=(msg)=>{
  console.log(msg)

}





const genPid = (() => {
  let seed = 0;
  return () => `pid_${Date.now()}_${++seed}`;
})();

const cigarData=[
  {
    name:"中华(硬)",
    code:6901028102102,
    spec:"84mm",
    price:360,
    company:"上海卷烟厂",
    brand:"中华"
  }
]
//采集的时候调用，

class Product {
  
  BrandError;//假烟无品牌状态
  constructor({ code, name, qty=1,isTrue,items}={}) {
    this.code = code;
    this._name = name; 
    this.qty = qty
    this.isTrue = isTrue
    this.items = isTrue ? (items || []) : null
    

    this.infoCache = null


  }
  //获取一体化系统物品的信息
  getOneSysInfo(){
    //获取一体化的品名，上传喷码的时候匹配
  }

  addItem(g){
    if(this.items.length>=this.qty){
      msgAlert("该品种已经采集完了，不能再添加")
      return 
    }
    this.items.push(g)
    return 
  }
  get remainQty(){
    return this.qty - this.items.length
  }
  // 采集状态，采集完变灰色      
  get itemsIsDone(){
    return !(this.isTrue && this.items.length < this.qty)
  }
  createTruelist(){ //一次性填充
    this.items.push(
      ...Array.from({length:this.qty},()=>new GenuineProduct(this.code))
    )

  }
  //手动输入的情况，没有输入规格，价格，需要从数据库中补全
  fulfillDetail(){
    if(!this.infoCache){
      this.infoCache = cigarData.find(i=>i.code===this.code)
      if(!this.infoCache){
        this.infoCache = {
          name: '未知商品',
          spec: '',
          price: 0,
          brand: '',
          company: ''
        };
       throw new Error(`未知商品码 ${this.code}`);
      } 
    }
    return this.infoCache
  }
  get name() { 
    if (this._name) return this._name;
    // if(!this.#name) return this.infoCache.name; 
   
  }
  get spec() { return this.infoCache.spec; }
  get price() { return this.infoCache.price; }
  get brand() { return this.infoCache.brand; }
  get company() { return this.infoCache.company; }
  //核价
  async fetchPrice(){
      //还要考虑假烟，获取品牌名称
    const resCode = await fetch(`/api/price/${this.code}`);
    const resCodeData = await resCode.json();
    if(resCodeData) {
      this.price = resCodeData.price;
      return
    }
      //code不在目录,尝试使用品名获取他的品牌名称
    const  brandName = this.name.split('(')[0]
    const resBrand = await fetch(`/api/brand/${brandName}`);
    const resBrandData = await resBrand.json();
    if(resBrandData) {
      this.price = resBrandData.price;
      return
    }
      //都没有命中，提示用户,BrandError属性将在ui层使用
    this.BrandError = true
    this.price = 0;
    
  }
  get wholePrice(){
    return this.qty * this.price
  }
  //返回万支
  get tenThousandQty(){
    return this.qty * 0.02
  }
  toPlain() {
    return {
      code: this.code,
      name: this.name,
      qty: this.qty,
      isTrue: this.isTrue,
      spec: this.spec,
      price: this.price,
      brand: this.brand,
      company: this.company,
      items: this.isTrue ? this.items.map(g => g.toJSON()) : null
    };
  }
  toJSON() {
    return {
      code: this.code,
      name: this.name,
      qty: this.qty,
      isTrue: this.isTrue,
      items: this.isTrue ? this.items : null
    }
  }
  //查看数据调用
  static fromJSON(data) {
    const p = new Product();
    p.code = data.code;
    p.name = data.name;//假烟可能只有品名没有条形码
    p.qty = data.qty;
    p.isTrue = data.isTrue;
    p.fulfillDetail();
    p.items = data.items ? data.items.map(g => new GenuineProduct(g)) : [];
  }
}
//读盘的时候，调用


class Case {
  constructor(caseId) {
    this.caseId = caseId;
    this.items = []
  }
  addItem(item) { 
    const arr = Array.isArray(item) ? item : [item]
    
    arr.forEach(e => this.items.push(new Product(e)))
    return this
  }
  static fromJSON({ caseId, items }) { 
    const c = new Case(caseId);
    c.addItem(items);
    return c
  }
  toJSON() {
    return  this.items 
  }
  get caseWholeQty(){
    return this.items.reduce((sum,cur)=>sum+cur.qty,0)
  }
  //和谐城市
  updateCity(oldCity, newCity, updater = () => {}) {
    this.items
      .flatMap(p => p.isTrue ? p.items : []) // 拉出所有 GenuineProduct
      .filter(g => g.city === oldCity)
      .forEach(g => {
        g.city = newCity;
        updater(g);
      });
  }
  async getPrice(){ 
    for(const c of this.items){
      await c.getPrice()
      await new Promise(r => setTimeout(r, 1000));
    }
  }


}


class GenuineProduct {
  constructor({code, A16, B16}={}) {
    this.code = code ?? ''; 
    this._A16 = '';
    this._B16 = '';
    this.cityInfo = undefined;
    A16 != null && (this.A16 = A16);
    B16 != null && (this.B16 = B16);
    
  }
  get A16() {
    return this._A16;
  }
  set A16(v) {
    if (v == null) return
    const raw = v.toString()
    this._A16 = raw
  }
  get B16() {
     return this._B16;
  }
  set B16(v) {
    if (v == null) return
    const raw = v.toString()
    if (raw.length >= 5 && raw.slice(0, 10) !== this.B16.slice(0, 10)) {
      
      this.cityInfo = getCityByAdcode(raw,(msg)=>console.log(msg)) 
      // console.log('城市变化了',this.cityInfo )
    }
    this._B16 = raw
    
    //如果前10位没有变化，则不需要重新获取城市
  }
  //需要重写，并不需要输入完整的16位
 
  get city(){
    return this.cityInfo ? this.cityInfo.city : '未知'
  }
  get getCityReg(){
     return this.cityInfo ? this.cityInfo.citycode : '未知'
  }
  //补全16位、错误提醒
  A16Error(){
    const errors = [false, false, false]
    
    return errors
  }
  A16Valid() {
    if (this.A16.length ===15) {
      msgAlert('不足，请输入16位');
      return false;
    }
    this.A16 = this.A16.padEnd(16, '*');
    return true;
  }
  B16Valid() {
    if (this.B16.length ===15) {
      msgAlert('不足，请输入16位');
      return false;
    }
    this.B16 = this.B16.padEnd(16, '*');
    return true;
  }
  toJSON() {
    return {
      A16: this.A16,
      B16: this.B16,
      citycode: this.getCityReg,
      city: this.city
    };
  }
}


export {
  Case,
  Product,
  GenuineProduct, 
  msgAlert,
}
