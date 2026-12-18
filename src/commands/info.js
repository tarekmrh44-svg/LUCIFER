"use strict";
const { uniqueCommands, fmtDuration } = require("./_lib");
module.exports = {
  config: { name: "معلومات", role: 0, category: "عام", description: "معلومات البوت" },
  onStart: async ({ message }) => {
    const cfg = global.GoatBot?.config || {};
    const up = Date.now() - (global.GoatBot?.startTime || Date.now());
    const online = !!global.GoatBot?.fcaApi;
    return message.reply(
      `🪪 معلومات البوت\n` +
      `الاسم: ${cfg.botName || cfg.core?.name || "LUCIFER"}\n` +
      `الإصدار: ${cfg.botVersion || cfg.core?.version || "1.0.0"}\n` +
      `الحالة: ${online ? "🟢 متصل" : "🔴 غير متصل"}\n` +
      `عدد الأوامر: ${uniqueCommands().length}\n` +
      `مدة التشغيل: ${fmtDuration(up)}`
    );
  },
};
