"use strict";
const { uniqueCommands } = require("./_lib");
module.exports = {
  config: { name: "مساعدة", aliases: ["اوامر"], role: 0, category: "عام", description: "دليل أوامر البوت" },
  onStart: async ({ message, prefix, role, args }) => {
    const cmds = uniqueCommands().filter(c => Number(c.config.role ?? 2) <= role);
    if (args[0]) {
      const q = args[0].toLowerCase();
      const c = cmds.find(x => x.config.name.toLowerCase() === q || (x.config.aliases || []).map(a => a.toLowerCase()).includes(q));
      if (!c) return message.reply("❌ أمر غير موجود.");
      const al = (c.config.aliases || []).length ? `\nالأسماء البديلة: ${c.config.aliases.map(a => prefix + a).join(" ، ")}` : "";
      return message.reply(`📌 ${prefix}${c.config.name}\n${c.config.description || ""}${al}`);
    }
    const groups = {};
    for (const c of cmds) (groups[c.config.category || "أخرى"] ||= []).push(c);
    let out = "📚 أوامر البوت\n";
    for (const [cat, list] of Object.entries(groups)) {
      out += `\n【 ${cat} 】\n` + list.map(c => `• ${prefix}${c.config.name} — ${c.config.description || ""}`).join("\n") + "\n";
    }
    out += `\nللتفاصيل: ${prefix}مساعدة <اسم الأمر>`;
    return message.reply(out.trim());
  },
};
