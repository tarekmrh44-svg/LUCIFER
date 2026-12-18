"use strict";
const { store, call, errMsg, once, getThreadInfo, botID } = require("./_lib");
const db = store("nameGuard", {});
module.exports = {
  config: { name: "اسم", role: 2, category: "المجموعات", description: "تغيير اسم المجموعة وحمايته" },
  onStart: async ({ api, event, args, prefix, message, threadID }) => {
    if (!event.isGroup) return message.reply("❌ هذا الأمر للمجموعات فقط.");
    const act = args[0];
    const data = db.read();

    if (act === "ايقاف") {
      delete data[threadID]; db.write(data);
      return message.reply("🔓 أُوقفت حماية الاسم.");
    }
    if (act === "حماية") {
      let name = args.slice(1).join(" ").trim();
      try {
        if (name) await call(c => api.setTitle(name, threadID, c));
        else name = (await getThreadInfo(api, threadID))?.threadName || "";
      } catch (e) { return message.reply("❌ تعذر تعيين الاسم: " + errMsg(e)); }
      if (!name) return message.reply(`الاستخدام: ${prefix}اسم حماية <الاسم>`);
      data[threadID] = name; db.write(data);
      return message.reply(`🔒 حماية الاسم مفعلة: ${name}`);
    }
    const name = args.join(" ").trim();
    if (!name) return message.reply(`الاستخدام:\n${prefix}اسم <الاسم>\n${prefix}اسم حماية [الاسم]\n${prefix}اسم ايقاف`);
    try { await call(c => api.setTitle(name, threadID, c)); if (data[threadID]) { data[threadID] = name; db.write(data); } }
    catch (e) { return message.reply("❌ تعذر تغيير الاسم: " + errMsg(e)); }
  },

  onEvent: async ({ api, event }) => {
    if (event.logMessageType !== "log:thread-name") return;
    if (String(event.author || "") === botID()) return;
    const guard = db.read()[event.threadID];
    if (!guard || event.logMessageData?.name === guard) return;
    if (!once(`name:${event.threadID}:${event.logMessageData?.name}:${event.timestamp || ""}`)) return;
    try { await call(c => api.setTitle(guard, event.threadID, c)); } catch (_) {}
  },
};
