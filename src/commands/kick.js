"use strict";
const { call, botID, errMsg, isID, getUserInfo, sleep } = require("./_lib");
module.exports = {
  config: { name: "طرد", role: 2, category: "المجموعات", description: "إزالة عضو من المجموعة (رد/منشن/ID)" },
  onStart: async ({ api, event, args, prefix, message, threadID }) => {
    if (!event.isGroup) return message.reply("❌ هذا الأمر للمجموعات فقط.");
    const ids = new Set(args.filter(isID));
    if (event.messageReply?.senderID) ids.add(String(event.messageReply.senderID));
    for (const id of Object.keys(event.mentions || {})) ids.add(String(id));
    if (!ids.size) return message.reply(`الاستخدام: ${prefix}طرد (رد على رسالة | منشن | ID)`);

    const cfg = global.GoatBot?.config || {};
    const protectedIds = new Set([botID(), cfg.ownerID, ...(cfg.superAdminBot || []), ...(cfg.adminBot || [])].filter(Boolean).map(String));
    const done = [], skipped = [], failed = [];
    for (const id of ids) {
      if (protectedIds.has(id)) { skipped.push(id); continue; }
      try { await call(c => api.removeUserFromGroup(id, threadID, c)); done.push(id); }
      catch (e) { failed.push(`${id} (${errMsg(e)})`); }
      await sleep(800);
    }
    let names = {};
    try { if (done.length) names = await getUserInfo(api, done); } catch (_) {}
    let out = "";
    if (done.length) out += `✅ طُرد: ${done.map(i => names?.[i]?.name || i).join("، ")}\n`;
    if (skipped.length) out += `🛡️ محمي (لا يُطرد): ${skipped.join("، ")}\n`;
    if (failed.length) out += `❌ فشل: ${failed.join("، ")}\n(يتطلب أن يكون البوت أدمن في المجموعة)`;
    return message.reply(out.trim());
  },
};
