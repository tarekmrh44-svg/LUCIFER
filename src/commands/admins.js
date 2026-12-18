"use strict";
const fs = require("fs");
const path = require("path");
const { getUserInfo, isID, errMsg } = require("./_lib");
const CONFIG = path.join(process.cwd(), "config.json");

function saveAdmins(list) {
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(CONFIG, "utf8")); } catch (_) { cfg = { ...(global.GoatBot?.config || {}) }; }
  cfg.adminBot = list;
  global._selfWriteConfig = true;
  fs.writeFileSync(CONFIG, JSON.stringify(cfg, null, 2), { mode: 0o600 });
  setTimeout(() => { global._selfWriteConfig = false; }, 3000);
  if (global.GoatBot?.config) global.GoatBot.config.adminBot = list;
}

module.exports = {
  config: { name: "المسؤولين", role: 2, category: "الإدارة", description: "عرض المسؤولين (التعديل للمالك فقط)" },
  onStart: async ({ api, args, role, prefix, message }) => {
    const cfg = global.GoatBot?.config || {};
    const act = args[0];
    if (act === "اضافة" || act === "ازالة") {
      if (role < 3) return message.reply("❌ التعديل للمالك فقط.");
      const id = args[1];
      if (!isID(id)) return message.reply(`الاستخدام: ${prefix}المسؤولين ${act} <ID>`);
      const list = (cfg.adminBot || []).map(String);
      try {
        if (act === "اضافة") {
          if (list.includes(id)) return message.reply("ℹ️ موجود مسبقاً.");
          saveAdmins([...list, id]);
          return message.reply(`✅ أُضيف المسؤول ${id}`);
        }
        if (!list.includes(id)) return message.reply("ℹ️ هذا المعرف ليس في قائمة المسؤولين.");
        saveAdmins(list.filter(x => x !== id));
        return message.reply(`✅ أُزيل المسؤول ${id}`);
      } catch (e) { return message.reply("❌ تعذر الحفظ: " + errMsg(e)); }
    }
    const owners = [cfg.ownerID, ...(cfg.superAdminBot || [])].filter(Boolean).map(String);
    const admins = (cfg.adminBot || []).map(String).filter(x => !owners.includes(x));
    const ids = [...new Set([...owners, ...admins])];
    let names = {};
    if (ids.length) { try { names = await getUserInfo(api, ids); } catch (_) {} }
    const row = id => `• ${names?.[id]?.name || "؟"} — ${id}`;
    return message.reply(
      `🛡️ المالكون:\n${owners.length ? [...new Set(owners)].map(row).join("\n") : "—"}\n\n` +
      `👮 المسؤولون:\n${admins.length ? admins.map(row).join("\n") : "—"}`
    );
  },
};
