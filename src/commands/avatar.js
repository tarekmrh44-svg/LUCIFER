"use strict";
const fs = require("fs");
const path = require("path");
const { call, errMsg } = require("./_lib");
module.exports = {
  config: { name: "تغييرالصورة", role: 2, category: "الإدارة", description: "تغيير صورة حساب البوت (بالرد على صورة)" },
  onStart: async ({ api, event, message }) => {
    const att = (event.messageReply?.attachments || []).find(a => a.type === "photo" || a.url);
    if (!att?.url) return message.reply("🖼️ رد على صورة لتعيينها كصورة للبوت.");
    if (typeof api.changeAvatar !== "function") return message.reply("❌ مكتبة FCA الحالية لا تدعم تغيير الصورة.");
    const file = path.join(process.cwd(), "data", `avatar_${Date.now()}.jpg`);
    let stream = null;
    try {
      const axios = require("axios");
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const res = await axios.get(att.url, { responseType: "arraybuffer", timeout: 30000 });
      fs.writeFileSync(file, Buffer.from(res.data));
      stream = fs.createReadStream(file);
      stream.on("error", () => {});
      await call(c => api.changeAvatar(stream, "", null, c));
      return message.reply("✅ تم تغيير الصورة.");
    } catch (e) {
      return message.reply("❌ فشل تغيير الصورة: " + errMsg(e));
    } finally {
      try { stream?.destroy(); } catch (_) {}
      try { fs.unlinkSync(file); } catch (_) {}
    }
  },
};
