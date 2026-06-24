export default {
    name: 'duel',
    groupOnly: true,
    execute: async (sock, sender, args, { from, msg, sessions }) => {
        // Initialize duel session map if not exists
        if (!sessions.duel) sessions.duel = new Map();
        const duelRequests = sessions.duel;

        let target;
        if (msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0]) {
            target = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
        } else if (msg.message.extendedTextMessage?.contextInfo?.participant) {
            target = msg.message.extendedTextMessage.contextInfo.participant;
        }

        if (!target || target === sender) {
            return sock.sendMessage(from, { text: '❌ Tag atau reply orang yang ingin kamu tantang duel!' });
        }

        // Cek jika target sudah ada tantangan lain
        if (duelRequests.has(target)) {
            return sock.sendMessage(from, { text: '⚠️ Orang tersebut masih memiliki tantangan duel yang menggantung.' });
        }

        // Simpan tantangan (berlaku 60 detik)
        duelRequests.set(target, { 
            challenger: sender, 
            time: Date.now() 
        });

        // Auto hapus tantangan setelah 60 detik
        setTimeout(() => {
            if (duelRequests.has(target) && duelRequests.get(target).challenger === sender) {
                duelRequests.delete(target);
            }
        }, 60000);

        const msgDuel = `⚔️ *DUEL CHALLENGE* ⚔️\n\n` +
                        `@${sender.split('@')[0]} menantang @${target.split('@')[0]} untuk bertarung!\n\n` +
                        `Ketik *.accept* untuk menerima atau *.reject* untuk menolak.\n` +
                        `_Tantangan ini berlaku selama 60 detik._`;

        await sock.sendMessage(from, { 
            text: msgDuel,
            mentions: [sender, target]
        });
    }
};
