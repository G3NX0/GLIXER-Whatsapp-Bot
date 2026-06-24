/**
 * .addmoney [target] [amount]
 * Perintah otoritas untuk menambah saldo pemain secara instan.
 */
export default {
    name: 'addmoney',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, msg, db }) => {
        let target = msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || 
                     msg.message.extendedTextMessage?.contextInfo?.participant;

        // Jika tidak ada reply/tag, cari dari argumen
        if (!target && args[0] && (args[0].includes('@') || !isNaN(args[0]))) {
            target = args[0].includes('@') ? args[0].replace(/[@]/g, '') + '@s.whatsapp.net' : args[0] + '@s.whatsapp.net';
        }

        if (!target) target = sender;

        const amount = parseInt(args.find(a => !isNaN(a)));
        if (!amount || isNaN(amount)) return sock.sendMessage(from, { text: '❌ *Boss, masukkan jumlah yang valid!*' });

        const userData = db.getUser(target);
        if (!userData) return sock.sendMessage(from, { text: '❌ *Target tidak ditemukan di database.*' });

        const newBalance = (userData.money || 0) + amount;
        db.updateUser(target, { money: newBalance });

        const targetName = userData.name || target.split('@')[0];

        // --- PREMIUM UI ---
        const output = `💸 *FINANCIAL GRANT SUCCESS* 💸\n` +
            `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
            `┃ 👤 *Receiver:* ${targetName}\n` +
            `┃ 💵 *Amount:* +$${amount.toLocaleString()}\n` +
            `┃ 💳 *Balance:* $${newBalance.toLocaleString()}\n` +
            `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
            `_Suntikan dana otoritas telah berhasil diproses._`;

        await sock.sendMessage(from, { 
            text: output,
            mentions: [target]
        });
    }
};
