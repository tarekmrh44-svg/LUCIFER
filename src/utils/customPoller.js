/**
 * SHIGA-Fca Architecte Core — Custom HTTP Poller (fallback for MQTT)
 * Copyright © 2025 SHIGA
 */
"use strict";
const axios = require("axios");

let _active = false;
let _timer  = null;

function stopPoller() {
  _active = false;
  if (_timer) { clearTimeout(_timer); _timer = null; }
}

function startPoller(api, handlerFn, intervalMs = 6000) {
  if (_active) return;
  _active = true;
  global.log?.info?.("POLLER", `Custom HTTP Poller — interval ${intervalMs}ms`);

  let lastSeen = "";
  // [FIX] آخر طابع زمني لكل محادثة؛ التشغيل الأول يسجّل الحالة فقط دون الرد على القديم
  const lastTs = new Map();
  let firstRun = true;
  async function poll() {
    if (!_active) return;
    try {
      // graphql thread list as keepalive + event source
      const threads = await new Promise((res, rej) => {
        api.getThreadList(5, null, ["INBOX"], (e, d) => e ? rej(e) : res(d));
      });
      const key = JSON.stringify((threads || []).map(t => t.threadID));
      if (key !== lastSeen) { lastSeen = key; global.lastMqttActivity = Date.now(); }

      // [FIX] تحويل الرسائل الجديدة إلى أحداث وتمريرها للمعالج (كان يُهمَل handlerFn تماماً)
      const me = String(api.getCurrentUserID?.() || "");
      for (const t of threads || []) {
        const tid = String(t.threadID || "");
        const ts = Number(t.lastMessageTimestamp || t.timestamp || 0);
        if (!tid || !ts) continue;
        const prev = lastTs.get(tid);
        lastTs.set(tid, ts);
        if (firstRun || prev === undefined || ts <= prev) continue;
        const sender = String(t.snippetSender || t.lastMessageSender || "");
        const body = t.snippet;
        if (!body || !sender || sender === me) continue;
        global.lastMqttActivity = Date.now();
        try {
          Promise.resolve(handlerFn(api, {
            type: "message", threadID: tid, senderID: sender, body: String(body),
            messageID: `poll_${tid}_${ts}`, timestamp: ts, isGroup: !!t.isGroup,
            attachments: [], mentions: {},
          }, global.GoatBot?.commands)).catch(e => global.log?.warn?.("POLLER", e.message));
        } catch (e) { global.log?.warn?.("POLLER", e.message); }
      }
      firstRun = false;
    } catch (e) {
      global.log?.warn?.("POLLER", e.message);
    }
    _timer = setTimeout(poll, intervalMs);
  }
  poll().catch(() => {});
}

module.exports = { startPoller, stopPoller };
