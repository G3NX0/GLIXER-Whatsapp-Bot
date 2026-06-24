import { items, RARITY } from '../lib/items.js';

export default {
    name: 'sell',
    execute: async (sock, sender, args, { from, db }) => {
        const query = args.join(' ').toLowerCase();
        if (!query) return sock.sendMessage(from, { text: `❌ *Gunakan:* \n.sell [nama item]\n.sell rarity [common/rare/etc]\n.sell all` });

        const latestUser = db.getUser(sender);
        let inventory = [...(latestUser.inventory || [])];
        if (inventory.length === 0) return sock.sendMessage(from, { text: `❌ Brankas Anda masih kosong.` });

        const equipped = latestUser.equipped || {};
        const equippedIds = Object.values(equipped);

        let soldItems = [];
        let totalEarnings = 0;

        if (query === 'all') {
            const toSell = inventory.filter(invItem => {
                const detail = items.find(it => it.id === invItem.id);
                return detail && 
                       detail.rarity !== 'MYTHIC' && 
                       detail.rarity !== 'LEGENDARY' && 
                       !equippedIds.includes(invItem.id);
            });

            if (toSell.length === 0) return sock.sendMessage(from, { text: `❌ Tidak ada item yang layak jual secara massal.` });

            toSell.forEach(s => {
                const detail = items.find(it => it.id === s.id);
                const price = detail.sell || Math.floor(detail.price * 0.2); // Sesuai aturan 20%
                const earnings = price * (s.count || 1);
                totalEarnings += earnings;
                soldItems.push({ name: detail.name, count: s.count || 1, earnings });
                inventory = inventory.filter(i => i.id !== s.id);
            });
        } else if (args[0] === 'rarity' && args[1]) {
            const targetRarity = args[1].toUpperCase();
            if (!RARITY[targetRarity]) return sock.sendMessage(from, { text: `❌ Rarity tidak valid.` });

            const toSell = inventory.filter(invItem => {
                const detail = items.find(it => it.id === invItem.id);
                return detail && detail.rarity === targetRarity && !equippedIds.includes(invItem.id);
            });

            if (toSell.length === 0) return sock.sendMessage(from, { text: `❌ Tidak ada item rarity *${targetRarity}* yang bisa dijual.` });

            toSell.forEach(s => {
                const detail = items.find(it => it.id === s.id);
                const price = detail.sell || Math.floor(detail.price * 0.2);
                const earnings = price * (s.count || 1);
                totalEarnings += earnings;
                soldItems.push({ name: detail.name, count: s.count || 1, earnings });
                inventory = inventory.filter(i => i.id !== s.id);
            });
        } else {
            const invIdx = inventory.findIndex(i => {
                const detail = items.find(it => it.id === i.id);
                return i.id.toLowerCase() === query || 
                       i.id.toLowerCase() === query.replace(/ /g, '_') ||
                       (detail && detail.name.toLowerCase() === query);
            });

            if (invIdx === -1) return sock.sendMessage(from, { text: `❌ Anda tidak memiliki item *${query}*.` });

            const invItem = inventory[invIdx];
            if (equippedIds.includes(invItem.id)) return sock.sendMessage(from, { text: `❌ Item sedang digunakan!` });

            const detail = items.find(it => it.id === invItem.id);
            const price = detail.sell || Math.floor(detail.price * 0.2);
            totalEarnings = price * (invItem.count || 1);
            soldItems.push({ name: detail.name, count: invItem.count || 1, earnings: totalEarnings });
            inventory.splice(invIdx, 1);
        }

        const newBalance = (latestUser.money || 0) + totalEarnings;
        db.updateUser(sender, {
            money: newBalance,
            inventory: inventory
        });
        db.updateQuestProgress(sender, 'sell', 1);

        let summary = soldItems.length > 5 
            ? `Berhasil menjual *${soldItems.length} jenis item* secara massal.`
            : soldItems.map(s => `• *${s.count}x ${s.name}*`).join('\n');

        await sock.sendMessage(from, { 
            text: `💰 *SALES SUCCESSFUL* 💰\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `${summary}\n` +
                `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n` +
                `💵 *Income:* +$${totalEarnings.toLocaleString()}\n` +
                `💳 *Current Balance:* $${newBalance.toLocaleString()}` 
        });
    }
};
