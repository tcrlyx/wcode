export async function getScreenInfo() {
  const displays = await chrome.system.display.getInfo();
  const currentWin = await chrome.windows.getCurrent(); // ← 这里
  const display =
    displays.find(
      d => currentWin.left >= d.bounds.left &&
           currentWin.left <= d.bounds.left + d.bounds.width
    ) || displays[0];
  const { left, top, width, height } = display.workArea;
  return () => ({ left, top, width, height });
}