import { items, RARITY } from '../lib/items.js';

export default {
    name: 'netrpg',
    execute: async (sock, sender, args, { from, userData, pushName }) => {
        const inventory = userData.inventory || [];
        const equipped = userData.equipped || { weapon: null, armor: null, acc: null };
        
        // Data containers
        const rarityStats = {};
        Object.keys(RARITY).forEach(r => {
            rarityStats[r] = { count: 0, shopVal: 0, sellVal: 0 };
        });

        let mostExpensive = { name: 'None', price: 0, rarity: 'COMMON' };
        let totalItems = 0;
        let grandTotalShop = 0;
        let grandTotalSell = 0;

        // Process function
        const processItem = (itemId, count = 1) => {
            const detail = items.find(it => it.id === itemId);
            if (!detail) return;

            const rarity = detail.rarity || 'COMMON';
            rarityStats[rarity].count += count;
            rarityStats[rarity].shopVal += (detail.price * count);
            rarityStats[rarity].sellVal += (detail.sell * count);

            grandTotalShop += (detail.price * count);
            grandTotalSell += (detail.sell * count);
            totalItems += count;

            if (detail.price > mostExpensive.price) {
                mostExpensive = { name: detail.name, price: detail.price, rarity: rarity };
            }
        };

        // 1. Process Inventory
        inventory.forEach(inv => processItem(inv.id, inv.count || 1));

        // 2. Process Equipped
        Object.values(equipped).forEach(eqId => {
            if (eqId) processItem(eqId, 1);
        });

        if (totalItems === 0) {
            return sock.sendMessage(from, { text: `📉 *NET WORTH - ${pushName}* 📉\n\n_Kamu tidak memiliki aset apa pun..._` });
        }

        // --- Build Output ---
        let output = `💰 *RPG NET WORTH ANALYSIS* 💰\n`;
        output += `👤 *Owner:* ${pushName}\n`;
        output += `📦 *Total Assets:* ${totalItems.toLocaleString()} items\n`;
        output += `──────────────────\n\n`;

        output += `📊 *VALUE BY RARITY:*\n`;
        Object.keys(RARITY).reverse().forEach(r => {
            const stats = rarityStats[r];
            if (stats.count > 0) {
                const rInfo = RARITY[r];
                output += `${rInfo.emoji} *${rInfo.name}:* ${stats.count} items\n`;
                output += `   └ 🛒 Shop: $${stats.shopVal.toLocaleString()}\n`;
                output += `   └ 💸 Sell: $${stats.sellVal.toLocaleString()}\n`;
            }
        });

        output += `\n💎 *MOST VALUABLE ASSET:*\n`;
        const meRarity = RARITY[mostExpensive.rarity] || { emoji: '⚪' };
        output += `> ${meRarity.emoji} *${mostExpensive.name}*\n`;
        output += `> Worth: $${mostExpensive.price.toLocaleString()}\n\n`;

        output += `🏦 *TOTAL VALUATION:*\n`;
        output += `╭──────────────────────────╮\n`;
        output += `│ 🏢 *Full Shop Price:* \n│ $${grandTotalShop.toLocaleString()}\n`;
        output += `│ 🏦 *Market (Sell) Value:* \n│ $${grandTotalSell.toLocaleString()}\n`;
        output += `╰──────────────────────────╯\n\n`;

        output += `_Estimasi kekayaan berdasarkan harga pasar Glixer Economy._`;

        await sock.sendMessage(from, { text: output });
    }
};
