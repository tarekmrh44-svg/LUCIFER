"use strict";
const { store, call, sleep, errMsg, once, getThreadInfo, botID } = require("./_lib");
const db = store("nickGuard", {});
const MAX = 50;
module.exports = {
  config: { name: "كنيات", role: 2, category: "المجموعات", description: "توحيد كنيات الأعضاء وحمايتها" },
  onStart: async ({ api, event, args, prefix, message, threadID }) => {
    if (!event.isGroup) return message.reply("❌ هذا الأمر للمجموعات فقط.");
    const act = args[0];
    const data = db.read();
    if (act === "ايقاف") { delete data[threadID]; db.write(data); return message.reply("🔓 أُوقفت حماية الكنيات."); }

    const guard = act === "حماية";
    const nick = (guard ? args.slice(1) : args).join(" ").trim();
    if (!nick) return message.reply(`الاستخدام:\n${prefix}كنيات <الكنية>\n${prefix}كنيات حماية <الكنية>\n${prefix}كنيات ايقاف`);
    if (nick.length > MAX) return message.reply(`❌ الحد الأقصى ${MAX} حرفاً.`);

    let info;
    try { info = await getThreadInfo(api, threadID); } catch (e) { return message.reply("❌ تعذر جلب الأعضاء: " + errMsg(e)); }
    if (guard) { data[threadID] = nick; db.write(data); }
    let ok = 0, bad = 0;
    for (const uid of info?.participantIDs || []) {
      try { await call(c => api.changeNickname(nick, threadID, uid, c)); ok++; } catch (_) { bad++; }
      await sleep(1200);
    }
    return message.reply(`🏷️ تم تعيين الكنية "${nick}" لـ ${ok} عضو${bad ? ` (فشل ${bad})` : ""}${guard ? "\n🔒 الحماية مفعلة" : ""}`);
  },

  onEvent: async ({ api, event }) => {
    if (event.logMessageType !== "log:user-nickname") return;
    const guard = db.read()[event.threadID];
    const uid = String(event.logMessageData?.participant_id || "");
    if (!guard || !uid || uid === botID()) return;
    if (event.logMessageData?.nickname === guard) return;
    if (!once(`nick:${event.threadID}:${uid}:${event.timestamp || Date.now()}`)) return;
    try { await call(c => api.changeNickname(guard, event.threadID, uid, c)); } catch (_) {}
  },
};
