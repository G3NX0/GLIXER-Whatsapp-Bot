import { items } from '../lib/items.js';

export default {
    name: 'buy',
    execute: async (sock, sender, args, { from, userData, db }) => {
        const query = args.join(' ').toLowerCase();
        if (!query) return sock.sendMessage(from, { text: `❌ Masukkan nama item!\nContoh: *.buy steel katana*` });

        const item = items.find(it => 
            it.shop && (
                it.id.toLowerCase() === query || 
                it.id.toLowerCase() === query.replace(/ /g, '_') ||
                it.name.toLowerCase() === query
            )
        );

        if (!item) return sock.sendMessage(from, { text: `❌ Item *${query}* tidak tersedia di Glixer Premium Store.` });

        if (userData.money < item.price) {
            return sock.sendMessage(from, { text: `❌ Saldo Anda tidak mencukupi! Butuh $${item.price.toLocaleString()}.` });
        }

        const inventory = userData.inventory || [];
        const invIdx = inventory.findIndex(i => i.id === item.id);
        
        if (invIdx !== -1) {
            inventory[invIdx].count = (inventory[invIdx].count || 1) + 1;
        } else {
            inventory.push({ id: item.id, count: 1 });
        }

        db.updateUser(sender, {
            money: userData.money - item.price,
            inventory: inventory
        });
        db.updateQuestProgress(sender, 'buy', 1);

        await sock.sendMessage(from, { 
            text: `✅ *TRANSAKSI BERHASIL* ✅\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `┃ 🛍️ *Item:* ${item.name.toUpperCase()}\n` +
                `┃ 💰 *Cost:* $${item.price.toLocaleString()}\n` +
                `┃ ✨ *Effect:* _${item.desc}_\n` +
                `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n` +
                `Item telah masuk ke brankas Anda.` 
        });
    }
};
