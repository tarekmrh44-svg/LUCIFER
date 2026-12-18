"use strict";
const { call, botID, errMsg } = require("./_lib");
module.exports = {
  config: { name: "حذف", role: 2, category: "الإدارة", description: "حذف رسالة البوت (بالرد عليها)" },
  onStart: async ({ api, event, message }) => {
    const r = event.messageReply;
    if (!r?.messageID) return message.reply("↩️ رد على رسالة البوت المراد حذفها.");
    if (String(r.senderID) !== botID()) return message.reply("❌ أستطيع حذف رسائلي فقط.");
    try { await call(c => api.unsendMessage(r.messageID, c)); }
    catch (e) { return message.reply("❌ تعذر الحذف: " + errMsg(e)); }
  },
};
