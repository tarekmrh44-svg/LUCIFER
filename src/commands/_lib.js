/**
 * SHIGA-Fca Architecte — مساعدات مشتركة للأوامر (يتجاهلها المحمّل لأن اسمها يبدأ بـ _)
 * Core By SHIGA
 */
"use strict";
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(process.cwd(), "data");

function store(name, def = {}) {
  const file = path.join(DATA_DIR, name + ".json");
  return {
    read() {
      try { return JSON.parse(fs.readFileSync(file, "utf8")); }
      catch (_) { return JSON.parse(JSON.stringify(def)); }
    },
    write(d) {
      try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(file, JSON.stringify(d, null, 2)); } catch (_) {}
    },
  };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const call = fn => new Promise((res, rej) => { try { fn((e, d) => (e ? rej(e) : res(d))); } catch (e) { rej(e); } });
const errMsg = e => String(e?.error || e?.message || e || "خطأ غير معروف");
const botID = () => String(global.GoatBot?.botID || "");

const send = (api, msg, tid) => call(c => api.sendMessage(msg, tid, c));
const getThreadInfo = (api, tid) => call(c => api.getThreadInfo(tid, c));
const getUserInfo = (api, ids) => call(c => api.getUserInfo(ids, c));

// منع تنفيذ نفس الحدث مرتين (الأوامر ذات الأسماء البديلة تُستدعى onEvent لها أكثر من مرة)
const _once = new Map();
function once(key, ttl = 8000) {
  const now = Date.now();
  for (const [k, t] of _once) if (now - t > ttl) _once.delete(k);
  if (_once.has(key)) return false;
  _once.set(key, now);
  return true;
}

function fmtDuration(ms) {
  let s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600);  s %= 3600;
  const m = Math.floor(s / 60);    s %= 60;
  return [d && `${d}ي`, h && `${h}س`, m && `${m}د`, (s || !(d || h || m)) && `${s}ث`].filter(Boolean).join(" ");
}

const uniqueCommands = () => [...new Set(global.GoatBot?.commands?.values() || [])].filter(c => c?.config?.name);

const isID = v => /^\d{5,20}$/.test(String(v || ""));

module.exports = { store, sleep, call, errMsg, botID, send, getThreadInfo, getUserInfo, once, fmtDuration, uniqueCommands, isID };
