import { jidNormalizedUser } from '@whiskeysockets/baileys';

/**
 * .debug
 * Perintah rahasia untuk melihat data Admin
 */
export default {
    name: 'debug',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, isBotAdmins, isAdmins, groupMetadata }) => {
        if (!groupMetadata) return sock.sendMessage(from, { text: "Metadata tidak ditemukan." });

        const botId = jidNormalizedUser(sock.user.id);
        const admins = groupMetadata.participants.filter(p => p.admin).map(p => p.id);

        let text = `⚙️ *DEBUG INFO* ⚙️\n\n`;
        text += `• *Bot JID:* ${botId}\n`;
        text += `• *Is Bot Admin:* ${isBotAdmins ? '✅' : '❌'}\n`;
        text += `• *Is Sender Admin:* ${isAdmins ? '✅' : '❌'}\n\n`;
        text += `👮 *Admin List:* \n${admins.join('\n')}`;

        await sock.sendMessage(from, { text });
    }
};
