export default {
    name: 'givelimit',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, msg, db }) => {
        let target = sender;

        // 1. Deteksi Target (Mention > Reply > Self)
        const contextInfo = msg.message.extendedTextMessage?.contextInfo;
        if (contextInfo?.mentionedJid?.[0]) {
            target = contextInfo.mentionedJid[0];
        } else if (contextInfo?.participant) {
            target = contextInfo.participant;
        } else if (args[0] && /^\d+$/.test(args[0].replace(/[^0-9]/g, '')) && args[0].length > 10) {
            target = args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net';
        }

        const amount = parseInt(args.find(a => !isNaN(a)));
        if (!amount || isNaN(amount)) return sock.sendMessage(from, { text: 'Masukkan jumlah Limit yang valid!' });

        const userData = db.getUser(target);
        const newLimit = (userData.limit || 0) + amount;
        db.updateUser(target, { limit: newLimit });

        await sock.sendMessage(from, { 
            text: `✅ *LIMIT ADDED* ✅\n\nTarget: @${target.split('@')[0]}\nJumlah: +${amount}\nLimit Sekarang: ${newLimit}`,
            mentions: [target]
        });
    }
};
