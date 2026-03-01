import { getScreenInfo } from './utils/getScreenInfo.js';

let getWorkArea; // 保存返回的同步函数
let popupWindow = null; //窗口id
const POPUP_URL = chrome.runtime.getURL('index.html'); // 弹窗页面
// 扩展启动时一次性初始化
chrome.runtime.onStartup.addListener(async () => {
  getWorkArea = await getScreenInfo();
});
// 监听窗口关闭事件，自动重置 popupWindow 变量
chrome.windows.onRemoved.addListener((windowId) => {
  if (popupWindow && popupWindow.id === windowId) {
    popupWindow = null;
  }
});
// 首次点击时兜底初始化
chrome.action.onClicked.addListener(async () => {
  if (!getWorkArea) getWorkArea = await getScreenInfo();
  if (popupWindow && !popupWindow.closed) {
    chrome.windows.update(popupWindow.id, {focused: true});
    return
  }
  //创建新窗口
  const { left: sl, top: st, width: sw, height: sh } = getWorkArea();
  const [pw, ph] = [800, 600];
  const left = Math.round(sl + (sw - pw) / 2);
  const top  = Math.round(st + (sh - ph) / 2);
  await chrome.windows.create({
    url:  POPUP_URL,
    type: 'popup',
    width: pw,
    height: ph,
    left,
    top,
    focused: true
  },(window)=>popupWindow =window
);
});