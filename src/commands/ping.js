"use strict";
const { getUserInfo, botID } = require("./_lib");
module.exports = {
  config: { name: "بنغ", role: 0, category: "عام", description: "اختبار سرعة استجابة البوت" },
  onStart: async ({ api, message }) => {
    const t = Date.now();
    try { await getUserInfo(api, [botID()]); } catch (_) {}
    return message.reply(`⚡ الاستجابة: ${Date.now() - t}ms`);
  },
};
