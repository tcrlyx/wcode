
/** 
* @param {string} key
* @returns 解析后的对象，无需JSON.parse
*/
const localDriver = {
  get(key) {
    try {
      const raw = window.localStorage.getItem(key)
      return Promise.resolve(raw ? JSON.parse(raw) : null)
    } catch {
      return Promise.resolve(null)
    }
  },
  set(key, val) {
    window.localStorage.setItem(key, JSON.stringify(val))
    return Promise.resolve()
  },
  remove(key) {
    window.localStorage.removeItem(key)
    return Promise.resolve()
  },
  clear() {
    window.localStorage.clear()
    return Promise.resolve()
  }
}

/* ==========  ② 将来可替换的驱动  ========== */
// 示例：chrome 扩展版（先注释掉，要用再打开）
// const chromeDriver = {
//   get(key)  { return chrome.storage.local.get([key]).then(r => r[key] ?? null) },
//   set(key, val) { return chrome.storage.local.set({ [key]: val }) },
//   remove(key)   { return chrome.storage.local.remove(key) },
//   clear()       { return chrome.storage.local.clear() }
// }

// 示例：服务器版（先注释掉）
// const serverDriver = {
//   get(key)      { return fetch(`/api/store/${key}`).then(r => r.ok ? r.json() : null) },
//   set(key, val) { return fetch(`/api/store/${key}`, {method:'PUT', body:JSON.stringify(val)}) },
//   remove(key)   { return fetch(`/api/store/${key}`, {method:'DELETE'}) },
//   clear()       { return fetch('/api/store', {method:'DELETE'}) }
// }

/* ==========  ③ 导出统一接口  ========== */

export const storage = localDriver