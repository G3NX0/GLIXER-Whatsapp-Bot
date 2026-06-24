import { items, RARITY } from '../lib/items.js';

export default {
    name: 'shop',
    execute: async (sock, sender, args, { from }) => {
        const category = args[0]?.toLowerCase();

        // Daftar kategori yang tersedia (Key: ID, Value: Info)
        const categories = {
            'potion': { emoji: '🧪', name: 'POTIONS' },
            'sword': { emoji: '⚔️', name: 'SWORDS' },
            'axe': { emoji: '🪓', name: 'AXES' },
            'spear': { emoji: '🔱', name: 'SPEARS' },
            'armor': { emoji: '🛡️', name: 'ARMORS' },
            'acc': { emoji: '💍', name: 'ACCESSORIES' },
            'material': { emoji: '💎', name: 'MATERIALS' }
        };

        const aliases = {
            'mat': 'material'
        };

        const targetCat = aliases[category] || category;

        if (!category || !categories[targetCat]) {
            let menu = `╭─── 🛍️ *GLIXER PREMIUM STORE* 🛍️ ───\n│\n`;
            menu += `│ 💡 *Silakan pilih departemen:* \n│\n`;
            Object.entries(categories).forEach(([id, info]) => {
                menu += `│ ${info.emoji} *.shop ${id}* \n`;
            });
            menu += `│\n├──────────────────────────\n`;
            menu += `│ 🛒 *Cara Beli:* \`.buy [nama item]\` \n`;
            menu += `╰──────────────────────────\n`;
            menu += `_Antigravity Engine - Glixer Economy_`;
            return sock.sendMessage(from, { text: menu });
        }

        // Tampilkan item berdasarkan kategori dan urutkan dari harga termurah
        const filteredItems = items
            .filter(it => it.type === targetCat && it.shop)
            .sort((a, b) => a.price - b.price);
        
        const catInfo = categories[targetCat];

        let msg = `┏━━ 🏛️ *${catInfo.name} DEPARTMENT* 🏛️ ━━┓\n\n`;
        
        filteredItems.forEach(it => {
            const rarityEmoji = RARITY[it.rarity]?.emoji || '⚪';
            let itemName = `${it.name.toUpperCase()}`;
            
            msg += `╭── 📦 *${itemName}* \n`;
            msg += `│ ${rarityEmoji} *Rarity:* ${it.rarity}\n`;
            msg += `│ 💰 *Price:* $${it.price.toLocaleString()}\n`;
            
            // Format stat agar lebih rapi
            let statLines = [];
            if (it.attr.atk) statLines.push(`⚔️ ATK +${it.attr.atk.toLocaleString()}`);
            if (it.attr.def) statLines.push(`🛡️ DEF +${it.attr.def.toLocaleString()}`);
            if (it.attr.hp) statLines.push(`❤️ HP +${it.attr.hp.toLocaleString()}`);
            if (it.attr.tier) statLines.push(`💎 Tier ${it.attr.tier}`);
            
            if (statLines.length > 0) {
                msg += `│ 📊 *Stats:* ${statLines.join(' | ')}\n`;
            }
            
            msg += `│ 📜 _${it.desc}_\n`;
            msg += `╰──────────────────────────\n\n`;
        });

        msg += `💡 *Ketik \`.buy [nama item]\` untuk memesan.*\n`;
        msg += `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛`;
        
        await sock.sendMessage(from, { text: msg });
    }
};
