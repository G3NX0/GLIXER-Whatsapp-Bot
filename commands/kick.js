import { parseJid } from '../lib/utils.js';

/**
 * .kick
 * Mengeluarkan member dari grup
 */
export default {
    name: 'kick',
    adminOnly: true,
    groupOnly: true,
    botAdminRequired: true,
    execute: async (sock, sender, args, { from, msg }) => {
        let target;
        if (msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
            target = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
        } else if (msg.message.extendedTextMessage?.contextInfo?.quotedMessage) {
            target = msg.message.extendedTextMessage.contextInfo.participant;
        } else if (args[0]) {
            target = parseJid(args[0]);
        }

        if (!target) return sock.sendMessage(from, { text: `❌ Tag atau reply member yang ingin dikick.` });

        await sock.groupParticipantsUpdate(from, [target], 'remove');
        await sock.sendMessage(from, { text: `✅ Berhasil mengeluarkan @${target.split('@')[0]}`, mentions: [target] });
    }
};
