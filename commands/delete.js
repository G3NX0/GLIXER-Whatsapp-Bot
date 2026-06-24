export default {
    name: 'delete',
    aliases: ["del"],
    adminOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, msg }) => {
        const jidNormalizedUser = (await import('@whiskeysockets/baileys')).jidNormalizedUser;
        
        if (!msg.message.extendedTextMessage?.contextInfo?.stanzaId) {
            return sock.sendMessage(from, { text: 'Reply pesan yang ingin dihapus!' });
        }

        const quotedParticipant = msg.message.extendedTextMessage.contextInfo.participant;
        const botId = jidNormalizedUser(sock.user.id);
        const normalizedParticipant = jidNormalizedUser(quotedParticipant);

        const key = {
            remoteJid: from,
            fromMe: normalizedParticipant === botId,
            id: msg.message.extendedTextMessage.contextInfo.stanzaId,
            participant: normalizedParticipant
        };

        try {
            await sock.sendMessage(from, { delete: key });
        } catch (err) {
            await sock.sendMessage(from, { text: `❌ Gagal menghapus pesan.\n*Error:* ${err.message}` });
        }
    }
};
