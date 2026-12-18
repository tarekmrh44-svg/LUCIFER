"use strict";
const { send, botID, fmtDuration } = require("./_lib");
const MIN = 15 * 1000, MAX = 24 * 3600 * 1000, IDLE = 16 * 60 * 1000, MAX_LEN = 1500;
const UNITS = { "ث": 1e3, "ثانية": 1e3, s: 1e3, "د": 6e4, "دقيقة": 6e4, m: 6e4, "س": 36e5, "ساعة": 36e5, h: 36e5 };

// الحالة عامة كي لا تتكرر عند /تحديث
const G = (global._lucifer = global._lucifer || { sessions: new Map(), listening: false });
if (!G.listening) {
  (global._msgListeners = global._msgListeners || []).push(({ threadID, senderID }) => {
    const s = G.sessions.get(String(threadID));
    if (s && String(senderID) !== botID()) s.lastHuman = Date.now();
  });
  G.listening = true;
}

function stop(tid) {
  const s = G.sessions.get(String(tid));
  if (!s) return false;
  clearInterval(s.timer);
  G.sessions.delete(String(tid));
  return true;
}

module.exports = {
  config: { name: "لوسيفر", role: 2, category: "المجموعات", description: "تكرار رسالة بفاصل زمني (15ث–24س)" },
  onStart: async ({ api, args, prefix, message, threadID }) => {
    const tid = String(threadID);
    if (args[0] === "ايقاف") return message.reply(stop(tid) ? "⏹️ تم الإيقاف." : "ℹ️ لا توجد عملية تعمل هنا.");

    const m = String(args[args.length - 1] || "").match(/^(\d+(?:\.\d+)?)(ثانية|دقيقة|ساعة|ث|د|س|s|m|h)$/i);
    const text = args.slice(0, -1).join(" ").trim();
    if (!m || !text) return message.reply(`الاستخدام:\n${prefix}لوسيفر صباح الخير 1د\n${prefix}لوسيفر ايقاف\n(ث=ثانية، د=دقيقة، س=ساعة)`);
    const every = Math.round(Number(m[1]) * UNITS[m[2].toLowerCase()]);
    if (every < MIN) return message.reply("❌ الحد الأدنى للفاصل 15 ثانية.");
    if (every > MAX) return message.reply("❌ الحد الأقصى للفاصل 24 ساعة.");
    if (text.length > MAX_LEN) return message.reply(`❌ الرسالة طويلة (الحد ${MAX_LEN} حرف).`);

    stop(tid);
    const s = { lastHuman: Date.now(), fails: 0 };
    s.timer = setInterval(async () => {
      if (Date.now() - s.lastHuman > IDLE) {
        stop(tid);
        try { await send(api, "⏹️ توقف لوسيفر تلقائياً (لا رسائل من الأعضاء منذ 16 دقيقة).", tid); } catch (_) {}
        return;
      }
      try { await send(api, text, tid); s.fails = 0; }
      catch (_) { if (++s.fails >= 3) stop(tid); }
    }, every);
    G.sessions.set(tid, s);
    return message.reply(`🌀 بدأ لوسيفر: كل ${fmtDuration(every)}\nللإيقاف: ${prefix}لوسيفر ايقاف`);
  },
};
