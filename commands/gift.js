import { items } from '../lib/items.js';

export default {
    name: 'gift',
    aliases: ['give', 'kirim'],
    execute: async (sock, sender, args, { from, msg, userData, db }) => {
        let target;
        let itemQuery;
        let qty = 1;

        // 1. Deteksi Target & Query
        if (msg.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
            // Jika membalas pesan: .gift [item] [qty]
            target = msg.message.extendedTextMessage.contextInfo.participant;
            
            if (args.length === 0) return sock.sendMessage(from, { text: '⚠️ *Gunakan:* .gift [nama item] [jumlah]' });
            
            // Cek apakah argumen terakhir adalah angka (qty)
            const lastArg = args[args.length - 1];
            if (!isNaN(lastArg) && lastArg > 0) {
                qty = parseInt(lastArg);
                itemQuery = args.slice(0, -1).join(' ');
            } else {
                itemQuery = args.join(' ');
            }
        } else if (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
            // Jika mention (@user): .gift @user [item] [qty]
            target = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
            
            if (args.length < 2) return sock.sendMessage(from, { text: '⚠️ *Gunakan:* .gift @user [nama item] [jumlah]' });
            
            // args[0] adalah mention
            const itemArgs = args.slice(1);
            const lastArg = itemArgs[itemArgs.length - 1];
            if (!isNaN(lastArg) && lastArg > 0) {
                qty = parseInt(lastArg);
                itemQuery = itemArgs.slice(0, -1).join(' ');
            } else {
                itemQuery = itemArgs.join(' ');
            }
        } else {
            return sock.sendMessage(from, { text: '⚠️ *Gunakan:* .gift @user [nama item] [jumlah]\nAtau balas pesan target dengan: .gift [nama item] [jumlah]' });
        }

        if (!itemQuery) return sock.sendMessage(from, { text: '❌ Nama item tidak jelas!' });

        // 2. Cari Item Berdasarkan Query
        const queryClean = itemQuery.toLowerCase().trim().replace(/\s/g, '_');
        let item = items.find(it => it.id.toLowerCase() === queryClean);
        if (!item) item = items.find(it => it.name.toLowerCase() === itemQuery.toLowerCase());
        if (!item) item = items.find(it => it.name.toLowerCase().includes(itemQuery.toLowerCase()));

        if (!item) return sock.sendMessage(from, { text: `❌ Item *"${itemQuery}"* tidak ditemukan!` });

        // 3. Validasi Diri Sendiri
        if (target === sender) {
            return sock.sendMessage(from, { text: '❌ Tidak bisa kirim item ke diri sendiri!' });
        }

        // 4. Cek Inventory Pengirim
        const senderInv = userData.inventory || [];
        const senderIdx = senderInv.findIndex(it => it.id === item.id);

        if (senderIdx === -1 || senderInv[senderIdx].count < qty) {
            return sock.sendMessage(from, { text: `❌ Item tidak cukup!\n📦 Kamu punya: ${senderIdx === -1 ? 0 : senderInv[senderIdx].count}x ${item.name}` });
        }

        // 5. Cek Penerima
        const recipientData = db.getUser(target);
        if (!recipientData) return sock.sendMessage(from, { text: '❌ User target tidak ditemukan!' });
        const recipientInv = recipientData.inventory || [];

        // 6. EKSEKUSI TRANSFER (Logic dari TDD)
        senderInv[senderIdx].count -= qty;
        if (senderInv[senderIdx].count <= 0) {
            senderInv.splice(senderIdx, 1);
        }

        const recipientIdx = recipientInv.findIndex(it => it.id === item.id);
        if (recipientIdx === -1) {
            recipientInv.push({ id: item.id, name: item.name, count: qty });
        } else {
            recipientInv[recipientIdx].count += qty;
        }

        // 7. Simpan Data
        userData.inventory = senderInv;
        recipientData.inventory = recipientInv;
        db.updateUser(sender, userData);
        db.updateUser(target, recipientData);

        // 8. Feedback
        const successMsg = `🎁 *GIFT BERHASIL* 🎁\n\n` +
            `📤 *Dari:* @${sender.split('@')[0]}\n` +
            `📥 *Ke:* @${target.split('@')[0]}\n` +
            `📦 *Item:* ${qty}x ${item.name}\n\n` +
            `Sisa di tas kamu: ${senderIdx === -1 || !senderInv[senderIdx] ? 0 : senderInv[senderIdx].count}x`;

        await sock.sendMessage(from, { 
            text: successMsg, 
            mentions: [sender, target] 
        });
    }
};
