import { items } from '../lib/items.js';

// Global Map untuk menyimpan permintaan trade (bisa diakses antar command)
if (!global.tradeRequests) global.tradeRequests = new Map();

export default {
    name: 'trade',
    groupOnly: true,
    execute: async (sock, sender, args, { from, msg, db }) => {
        // 1. Target
        let target = msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
        if (!target) return sock.sendMessage(from, { text: 'Tag orang yang ingin diajak trade!' });
        if (target === sender) return sock.sendMessage(from, { text: 'Kamu tidak bisa trade dengan diri sendiri!' });

        // 2. Parsing Argumen: .trade @tag [ItemA] [QtyA] [ItemB] [QtyB]
        // Contoh: .trade @tag potion 5 iron 2
        const cleanArgs = args.filter(a => !a.includes('@'));
        if (cleanArgs.length < 4) {
            return sock.sendMessage(from, { text: 'Format salah!\nContoh: *.trade @tag potion 5 iron 2*\n(Menukar 5 Potion dengan 2 Iron)' });
        }

        const qtyA = parseInt(cleanArgs[1]);
        const qtyB = parseInt(cleanArgs[3]);
        const itemQueryA = cleanArgs[0].toLowerCase();
        const itemQueryB = cleanArgs[2].toLowerCase();

        if (isNaN(qtyA) || isNaN(qtyB)) return sock.sendMessage(from, { text: 'Jumlah item harus berupa angka!' });

        const itemA = items.find(it => it.id === itemQueryA || it.name.toLowerCase().includes(itemQueryA));
        const itemB = items.find(it => it.id === itemQueryB || it.name.toLowerCase().includes(itemQueryB));

        if (!itemA || !itemB) return sock.sendMessage(from, { text: 'Salah satu item tidak ditemukan!' });

        // 3. Validasi Inventory Pengirim (A)
        const userA = db.getUser(sender);
        const invA = userA.inventory || [];
        const ownedA = invA.find(i => i.id === itemA.id);

        if (!ownedA || ownedA.count < qtyA) {
            return sock.sendMessage(from, { text: `❌ Kamu tidak memiliki *${qtyA}x ${itemA.name}*!` });
        }

        // 4. Simpan Request
        const tradeId = `${sender}-${target}`;
        global.tradeRequests.set(tradeId, {
            from: sender,
            to: target,
            itemA: itemA.id,
            qtyA: qtyA,
            itemB: itemB.id,
            qtyB: qtyB,
            timestamp: Date.now()
        });

        const tradeMsg = `🤝 *TRADE OFFER* 🤝\n\n` +
                         `@${sender.split('@')[0]} ingin menukar:\n` +
                         `📦 *${qtyA}x ${itemA.name}*\n` +
                         `DENGAN MILIKMU:\n` +
                         `📦 *${qtyB}x ${itemB.name}*\n\n` +
                         `Ketik *.accepttrade* untuk setuju atau *.rejecttrade* untuk menolak.`;

        await sock.sendMessage(from, { text: tradeMsg, mentions: [sender, target] });

        // Timeout 60 detik
        setTimeout(() => {
            if (global.tradeRequests.has(tradeId)) {
                global.tradeRequests.delete(tradeId);
            }
        }, 60000);
    }
};
