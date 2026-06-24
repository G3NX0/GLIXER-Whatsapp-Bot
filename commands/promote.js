import { parseJid } from '../lib/utils.js';

/**
 * .promote
 * Menjadikan member sebagai Admin
 */
export default {
    name: 'promote',
    adminOnly: true,
    groupOnly: true,
    botAdminRequired: true,
    execute: async (sock, sender, args, { from, msg }) => {
        let target;
        if (msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
            target = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
        } else if (msg.message.extendedTextMessage?.contextInfo?.quotedMessage) {
            target = msg.message.extendedTextMessage.contextInfo.participant;
        }

        if (!target) return sock.sendMessage(from, { text: `❌ Tag atau reply member yang ingin dipromote.` });

        await sock.groupParticipantsUpdate(from, [target], 'promote');
        await sock.sendMessage(from, { text: `✅ Sekarang @${target.split('@')[0]} adalah Admin.`, mentions: [target] });
    }
};
