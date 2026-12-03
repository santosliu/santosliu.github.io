// ==UserScript==
// @name         Clean Threads URL Parameters (Dynamic)
// @namespace    http://tampermonkey.net/
// @version      1.6
// @description  Threads 網址自動移除 xmt、slof、hpir、http_ref 追蹤參數（含 SPA 內部跳轉、複製連結）
// @author       santosliu
// @match        https://www.threads.net/*
// @match        https://www.threads.com/*
// @run-at       document-start
// @downloadURL  https://santosliu.github.io/userscripts/clean-threads-params.user.js
// @updateURL    https://santosliu.github.io/userscripts/clean-threads-params.user.js
// @grant        none
// @sandbox      raw
// @inject-into  page
// ==/UserScript==

(function() {
    'use strict';

    const PARAMS = ['xmt', 'slof', 'hpir', 'http_ref'];

    // 回傳移除追蹤參數後的網址；沒變就回傳原字串
    function stripURL(href) {
        try {
            const url = new URL(href, location.href);
            let changed = false;
            PARAMS.forEach(p => {
                if (url.searchParams.has(p)) {
                    url.searchParams.delete(p);
                    changed = true;
                }
            });
            return changed ? url.toString() : href;
        } catch (e) {
            return href;
        }
    }

    function cleanURL() {
        const cleaned = stripURL(location.href);
        if (cleaned !== location.href) {
            origReplace.call(history, history.state, '', cleaned);
        }
    }

    // 掛在 History.prototype 上，Threads 不論用哪種方式呼叫都會被攔到
    const origPush = History.prototype.pushState;
    const origReplace = History.prototype.replaceState;
    History.prototype.pushState = function(state, title, url) {
        return origPush.call(this, state, title, url == null ? url : stripURL(String(url)));
    };
    History.prototype.replaceState = function(state, title, url) {
        return origReplace.call(this, state, title, url == null ? url : stripURL(String(url)));
    };

    cleanURL();
    window.addEventListener('DOMContentLoaded', cleanURL);
    window.addEventListener('load', cleanURL);
    window.addEventListener('popstate', cleanURL);
    // Chrome 的 Navigation API：任何站內跳轉完成後再清一次
    if (window.navigation) navigation.addEventListener('navigatesuccess', cleanURL);

    // 「複製連結」：清掉寫入剪貼簿文字中的 Threads 網址參數
    const THREADS_URL = /https?:\/\/(?:www\.)?threads\.(?:com|net)\/[^\s"'<>]+/g;
    const cleanText = text => typeof text === 'string' ? text.replace(THREADS_URL, stripURL) : text;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        const origWrite = navigator.clipboard.writeText.bind(navigator.clipboard);
        navigator.clipboard.writeText = text => origWrite(cleanText(text));
    }

    // 舊式 execCommand('copy') 或手動選取複製
    document.addEventListener('copy', e => {
        const sel = String(window.getSelection());
        const cleaned = cleanText(sel);
        if (cleaned !== sel) {
            e.clipboardData.setData('text/plain', cleaned);
            e.preventDefault();
        }
    });
})();
