"use strict";
const path = require("path");
module.exports = {
  config: { name: "تحديث", role: 2, category: "الإدارة", description: "إعادة تحميل الأوامر دون إعادة تشغيل" },
  onStart: async ({ message }) => {
    try {
      const { loadCommands } = require("../engine/loader");
      const cmds = loadCommands(path.join(process.cwd(), "src/commands"));
      global.GoatBot.commands = cmds;
      global.commands = cmds;
      return message.reply(`♻️ تم تحميل ${new Set(cmds.values()).size} أمر.`);
    } catch (e) { return message.reply("❌ فشل التحديث: " + (e?.message || e)); }
  },
};
