import { RARITY } from '../lib/items.js';

/**
 * .market
 * Melihat daftar item yang sedang dijual oleh pemain lain.
 */
export default {
    name: 'market',
    execute: async (sock, sender, args, { from, db }) => {
        const market = db.getMarket();

        if (market.length === 0) {
            return sock.sendMessage(from, { text: `🏪 *GLOBAL MARKETPLACE* 🏪\n\n_Saat ini belum ada barang yang dijual..._` });
        }

        let msg = `🏪 *GLOBAL MARKETPLACE* 🏪\n\n`;
        msg += `_Gunakan .buymarket [ID] untuk membeli._\n\n`;

        market.slice(-20).forEach((item, i) => {
            const rarityInfo = RARITY[item.rarity] || { emoji: '⚪', name: 'Common' };
            msg += `${i + 1}. ${rarityInfo.emoji} *${item.itemName}*\n`;
            msg += `   💰 Harga: *${item.price.toLocaleString()} Coins*\n`;
            msg += `   👤 Penjual: ${item.sellerName}\n`;
            msg += `   🆔 ID: \`${item.id}\`\n\n`;
        });

        if (market.length > 20) {
            msg += `_...dan ${market.length - 20} item lainnya._`;
        }

        await sock.sendMessage(from, { text: msg });
    }
};
