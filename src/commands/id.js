"use strict";
module.exports = {
  config: { name: "ايدي", role: 0, category: "عام", description: "عرض معرف المستخدم والمحادثة" },
  onStart: async ({ event, message, senderID, threadID }) => {
    let out = `🆔 معرفك: ${senderID}\n💬 معرف المحادثة: ${threadID}`;
    if (event.messageReply?.senderID) out += `\n↩️ معرف صاحب الرسالة المردود عليها: ${event.messageReply.senderID}`;
    return message.reply(out);
  },
};
