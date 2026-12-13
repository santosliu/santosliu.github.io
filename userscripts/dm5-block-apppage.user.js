// ==UserScript==
// @name         DM5 移除 Android 轉 App 下載頁
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  DM5 手機版在 Android 會被轉址到 App 下載頁，趁內嵌 script 執行前把轉址 script 拿掉
// @author       santosliu
// @match        *://*.dm5.cn/m*
// @match        *://*.dm5.com/m*
// @run-at       document-start
// @downloadURL  https://santosliu.github.io/userscripts/dm5-block-apppage.user.js
// @updateURL    https://santosliu.github.io/userscripts/dm5-block-apppage.user.js
// @grant        none
// ==/UserScript==
// 瀏覽器執行內嵌 script 之前會先跑 MutationObserver，可以趁這時把轉址 script 拿掉
new MutationObserver((ms, ob) => {
  for (const m of ms) for (const n of m.addedNodes)
    if (n.tagName === 'SCRIPT' && n.textContent.includes('/apppage/')) {
      n.type = 'text/blocked'; n.remove(); ob.disconnect();
    }
}).observe(document, { childList: true, subtree: true });
