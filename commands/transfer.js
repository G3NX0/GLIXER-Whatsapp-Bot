export default {
    name: 'transfer',
    aliases: ['tf', 'pay', 'bagi'],
    execute: async (sock, sender, args, { from, msg, userData, db }) => {
        let target;
        let amountStr;

        // 1. Deteksi Target & Jumlah
        if (msg.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
            // Jika membalas pesan
            target = msg.message.extendedTextMessage.contextInfo.participant;
            amountStr = args[0];
        } else if (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
            // Jika mention (@user)
            target = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
            amountStr = args[1]; // .tf @user 100
        } else {
            return sock.sendMessage(from, { text: '⚠️ *FORMAT SALAH*\n\nGunakan: *.transfer @user [jumlah]*\nAtau balas pesan target dengan: *.transfer [jumlah]*' });
        }

        const amount = parseInt(amountStr);

        // 2. Validasi Angka
        if (isNaN(amount) || amount <= 0) {
            return sock.sendMessage(from, { text: '❌ Jumlah transfer harus angka positif yang valid!' });
        }

        // 3. Validasi Diri Sendiri
        if (target === sender) {
            return sock.sendMessage(from, { text: '❌ Tidak bisa transfer uang ke diri sendiri!' });
        }

        // 4. Cek Saldo Pengirim
        if (userData.money < amount) {
            return sock.sendMessage(from, { text: `❌ Saldo tidak cukup!\n💰 Saldo Anda: Rp ${userData.money.toLocaleString()}` });
        }

        // 5. Cek Penerima di Database
        const recipientData = db.getUser(target);
        if (!recipientData) {
            return sock.sendMessage(from, { text: '❌ User target tidak ditemukan di database!' });
        }

        // 6. Eksekusi Transfer
        userData.money -= amount;
        recipientData.money += amount;

        // 7. Simpan ke Database
        db.updateUser(sender, userData);
        db.updateUser(target, recipientData);

        // 8. Berikan Feedback
        const targetNum = target.split('@')[0];
        const successMsg = `✅ *TRANSFER BERHASIL* ✅\n\n` +
            `📤 *Dari:* @${sender.split('@')[0]}\n` +
            `📥 *Ke:* @${targetNum}\n` +
            `💰 *Jumlah:* Rp ${amount.toLocaleString()}\n\n` +
            `Sisa Saldo Anda: Rp ${userData.money.toLocaleString()}`;

        await sock.sendMessage(from, { 
            text: successMsg, 
            mentions: [sender, target] 
        });
    }
};
