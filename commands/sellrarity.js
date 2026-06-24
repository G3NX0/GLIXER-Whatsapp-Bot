import { items, RARITY } from '../lib/items.js';

export default {
    name: 'sellrarity',
    aliases: ["sr"],
    description: 'Menjual semua item berdasarkan rarity tertentu',
    execute: async (sock, sender, args, { from, db }) => {
        const target = args[0]?.toUpperCase();
        if (!target || !RARITY[target]) {
            const listRarity = Object.keys(RARITY).join(', ');
            return sock.sendMessage(from, { text: `❌ *Masukkan Rarity!* \nContoh: .sellrarity legendary\n\nDaftar Rarity: ${listRarity}` });
        }

        const latestUser = db.getUser(sender);
        let inventory = [...(latestUser.inventory || [])];
        if (inventory.length === 0) return sock.sendMessage(from, { text: `❌ Tas Boss masih kosong.` });

        const equipped = latestUser.equipped || {};
        const equippedIds = Object.values(equipped);

        let totalEarnings = 0;
        let soldCount = 0;
        let itemsSoldList = [];

        // Filter and Process
        const newInventory = inventory.filter(invItem => {
            const detail = items.find(it => it.id === invItem.id);
            if (detail && detail.rarity === target && !equippedIds.includes(invItem.id)) {
                const price = detail.sell || Math.floor(detail.price * 0.2);
                const earnings = price * (invItem.count || 1);
                totalEarnings += earnings;
                soldCount += (invItem.count || 1);
                itemsSoldList.push(`• ${invItem.count || 1}x ${detail.name}`);
                return false; // Remove from inventory
            }
            return true; // Keep in inventory
        });

        if (totalEarnings === 0) {
            return sock.sendMessage(from, { text: `❌ Tidak ada item dengan rarity *${target}* yang bisa dijual (mungkin sedang dipakai).` });
        }

        // Update DB
        db.updateUser(sender, {
            money: (latestUser.money || 0) + totalEarnings,
            inventory: newInventory
        });

        const rInfo = RARITY[target];
        let summaryText = itemsSoldList.length > 8 
            ? `Berhasil menjual *${soldCount} item* dengan rarity ${rInfo.emoji} *${target}*.`
            : itemsSoldList.join('\n');

        const output = `💰 *BULK SALE: ${target}* 💰\n` +
            `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
            `${summaryText}\n` +
            `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n` +
            `✨ *Total Sold:* ${soldCount} items\n` +
            `💵 *Earnings:* +$${totalEarnings.toLocaleString()}\n` +
            `💳 *New Balance:* $${((latestUser.money || 0) + totalEarnings).toLocaleString()}\n\n` +
            `_Item yang sedang di-equip tidak ikut terjual._`;

        await sock.sendMessage(from, { text: output });
    }
};
