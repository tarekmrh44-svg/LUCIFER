"use strict";
const { store, call, errMsg, once, botID } = require("./_lib");
const db = store("botNick", { nickname: "", enabled: true });
const MAX = 50;
module.exports = {
  config: { name: "كنية_البوت", role: 2, category: "الإدارة", description: "تعيين كنية البوت تلقائياً عند دخول المجموعات" },
  onStart: async ({ api, event, args, prefix, message, threadID }) => {
    const data = db.read();
    const act = args[0];
    if (!act) return message.reply(`الاستخدام:\n${prefix}كنية_البوت <الكنية>\n${prefix}كنية_البوت ايقاف\n${prefix}كنية_البوت تشغيل\n\nالحالية: ${data.nickname || "—"} (${data.enabled ? "مفعلة" : "متوقفة"})`);
    if (act === "ايقاف") { data.enabled = false; db.write(data); return message.reply("⏸️ أُوقف التعيين التلقائي."); }
    if (act === "تشغيل") {
      data.enabled = true; db.write(data);
      if (data.nickname && event.isGroup) { try { await call(c => api.changeNickname(data.nickname, threadID, botID(), c)); } catch (_) {} }
      return message.reply("▶️ تم التشغيل.");
    }
    const nick = args.join(" ").trim();
    if (nick.length > MAX) return message.reply(`❌ الحد الأقصى ${MAX} حرفاً.`);
    data.nickname = nick; data.enabled = true; db.write(data);
    if (event.isGroup) {
      try { await call(c => api.changeNickname(nick, threadID, botID(), c)); }
      catch (e) { return message.reply("✅ حُفظت الكنية، لكن تعذر تطبيقها هنا: " + errMsg(e)); }
    }
    return message.reply(`🎭 كنية البوت: ${nick}`);
  },

  onEvent: async ({ api, event }) => {
    if (event.logMessageType !== "log:subscribe") return;
    const added = (event.logMessageData?.addedParticipants || []).map(p => String(p.userFbId || p.userId || ""));
    if (!added.includes(botID())) return;
    const data = db.read();
    if (!data.enabled || !data.nickname) return;
    if (!once(`botnick:${event.threadID}:${event.timestamp || ""}`)) return;
    try { await call(c => api.changeNickname(data.nickname, event.threadID, botID(), c)); } catch (_) {}
  },
};
