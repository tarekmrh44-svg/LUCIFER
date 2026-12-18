"use strict";
const { call, botID, errMsg, isID } = require("./_lib");
module.exports = {
  config: { name: "غروبات", role: 2, category: "المجموعات", description: "عرض مجموعات البوت أو الخروج من واحدة" },
  onStart: async ({ api, args, prefix, message, senderID }) => {
    let groups = [];
    try {
      const list = await call(c => api.getThreadList(50, null, ["INBOX"], c));
      groups = (list || []).filter(t => t.isGroup);
    } catch (e) { return message.reply("❌ تعذر جلب المجموعات: " + errMsg(e)); }

    global._grpList = global._grpList || {};
    global._grpList[senderID] = groups.map(g => g.threadID);

    if (args[0] === "خروج") {
      const t = args[1];
      const tid = isID(t) && String(t).length >= 10 ? String(t) : global._grpList[senderID][Number(t) - 1];
      if (!tid) return message.reply(`الاستخدام: ${prefix}غروبات خروج <رقم|ID>`);
      try { await call(c => api.removeUserFromGroup(botID(), tid, c)); return message.reply("✅ غادرت المجموعة."); }
      catch (e) { return message.reply("❌ تعذر الخروج: " + errMsg(e)); }
    }

    if (!groups.length) return message.reply("ℹ️ لا توجد مجموعات.");
    const rows = groups.slice(0, 20).map((g, i) =>
      `${i + 1}. ${g.name || "بدون اسم"} — ${g.participants?.length ?? g.participantIDs?.length ?? "؟"} عضو\n   ${g.threadID}`);
    return message.reply(`🗂️ المجموعات (${groups.length}):\n\n${rows.join("\n")}\n\nللخروج: ${prefix}غروبات خروج <رقم>`);
  },
};
