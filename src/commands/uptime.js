"use strict";
const { fmtDuration } = require("./_lib");
const mb = n => (n / 1024 / 1024).toFixed(1) + "MB";
module.exports = {
  config: { name: "مدة", role: 0, category: "عام", description: "مدة التشغيل واستهلاك الذاكرة" },
  onStart: async ({ message }) => {
    const cfg = global.GoatBot?.config || {};
    const m = process.memoryUsage();
    const up = Date.now() - (global.GoatBot?.startTime || Date.now());
    return message.reply(
      `⏳ مدة التشغيل: ${fmtDuration(up)}\n` +
      `🟩 Node.js: ${process.version}\n` +
      `🧠 الذاكرة: ${mb(m.rss)}\n` +
      `📦 Heap: ${mb(m.heapUsed)} / ${mb(m.heapTotal)}\n` +
      `👤 المطور: SHIGA\n` +
      `🏷️ الإصدار: ${cfg.botVersion || cfg.core?.version || "1.0.0"}`
    );
  },
};
