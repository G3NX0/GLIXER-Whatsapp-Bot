import { items, RARITY } from '../lib/items.js';
import { calculateTotalStats } from '../lib/rpg.js';

export default {
    name: 'inventory',
    aliases: ['inv', 'tas'],
    execute: async (sock, sender, args, { from, userData, pushName }) => {
        const inv = userData.inventory || [];
        
        if (inv.length === 0) {
            return sock.sendMessage(from, { text: `🎒 *INVENTORY - ${pushName}* 🎒\n\n_Tas kamu kosong melompong..._` });
        }

        let msg = `🎒 *INVENTORY - ${pushName}* 🎒\n\n`;
        
        const categories = {
            equipment: { name: '⚔️ WEAPONS', items: [] },
            armor: { name: '🛡️ ARMOR', items: [] },
            acc: { name: '💍 ACCESSORIES', items: [] },
            potion: { name: '🧪 POTIONS', items: [] },
            material: { name: '🧱 MATERIALS', items: [] },
            other: { name: '📦 OTHERS', items: [] }
        };

        inv.forEach((invItem) => {
            const itemDetail = items.find(it => it.id === invItem.id);
            if (!itemDetail) return;

            const rarityEmoji = RARITY[itemDetail.rarity]?.emoji || '⚪';
            let itemLabel = `${rarityEmoji} *${itemDetail.name}* (x${invItem.count || 1})`;
            
            if (itemDetail.type.startsWith('mat_') && itemDetail.attr?.tier) {
                itemLabel += ` [Lvl ${itemDetail.attr.tier}]`;
            }

            // Tentukan Kategori
            let cat = 'other';
            if (['sword', 'axe', 'spear'].includes(itemDetail.type)) cat = 'equipment';
            else if (itemDetail.type === 'armor') cat = 'armor';
            else if (itemDetail.type === 'acc') cat = 'acc';
            else if (itemDetail.type === 'potion') cat = 'potion';
            else if (itemDetail.type.startsWith('mat_')) cat = 'material';

            categories[cat].items.push(itemLabel);
        });

        // Bangun Pesan
        Object.values(categories).forEach(cat => {
            if (cat.items.length > 0) {
                msg += `─── [ ${cat.name} ] ───\n`;
                msg += cat.items.join('\n') + '\n\n';
            }
        });

        const totalStats = calculateTotalStats(userData);
        msg += `📊 *SUMMARY STATS:*\n`;
        msg += `⚔️ ATK: ${totalStats.atk} | 🛡️ DEF: ${totalStats.def}\n`;
        msg += `❤️ HP: ${userData.hp}/${totalStats.maxHp}\n\n`;
        msg += `_Ketik .equip [nama] untuk memakai gear._`;

        await sock.sendMessage(from, { text: msg });
    }
};
