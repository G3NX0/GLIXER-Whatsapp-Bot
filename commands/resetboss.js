export default {
    name: 'resetboss',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, db, msg }) => {
        const { jidNormalizedUser } = (await import('@whiskeysockets/baileys'));
        let target = sender;

        // 1. Deteksi Target (Tag > Reply > Nomor > Self)
        const contextInfo = msg.message.extendedTextMessage?.contextInfo;
        if (contextInfo?.mentionedJid?.[0]) {
            target = jidNormalizedUser(contextInfo.mentionedJid[0]);
        } else if (contextInfo?.participant) {
            target = jidNormalizedUser(contextInfo.participant);
        } else if (args[0] && args[0].includes('@')) {
            target = jidNormalizedUser(args[0]);
        } else if (args[0] && /^\d+$/.test(args[0].replace(/[^0-9]/g, ''))) {
            target = jidNormalizedUser(args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net');
        }

        const userData = db.getUser(target);
        if (!userData) return sock.sendMessage(from, { text: `❌ User *${target.split('@')[0]}* tidak ditemukan di database!` });

        // 2. Reset Cooldown Boss & Miniboss
        db.updateUser(target, { 
            lastBoss: 0,
            lastMiniboss: 0 
        });

        await sock.sendMessage(from, { 
            text: `✅ *BOSS COOLDOWN RESET* ✅\n\n` +
                  `👤 *Target:* @${target.split('@')[0]}\n` +
                  `⏳ *Status:* World Boss & Miniboss Cooldown dihapus.\n\n` +
                  `Silakan bertarung kembali, ksatria!`, 
            mentions: [target] 
        });
    }
};
