import { items } from '../lib/items.js';
import { calculateTotalStats } from '../lib/rpg.js';

export default {
    name: 'equip',
    execute: async (sock, sender, args, { from, userData, db }) => {
        const query = args.join(' ').toLowerCase().replace(/_/g, ' ');
        if (!query) return sock.sendMessage(from, { text: 'Sebutkan nama item yang ingin kamu pakai!' });

        let inventory = userData.inventory || [];
        
        // Cari di inventory dulu (berdasarkan nama atau ID)
        const foundIdx = inventory.findIndex(inv => {
            const itemData = items.find(it => it.id === inv.id);
            return itemData && (itemData.id.toLowerCase() === query || itemData.name.toLowerCase().includes(query));
        });
        
        if (foundIdx === -1) return sock.sendMessage(from, { text: `❌ Kamu tidak memiliki item *${query}* di inventory!` });
        
        const itemDetail = items.find(it => it.id === inventory[foundIdx].id);
        if (!itemDetail) return sock.sendMessage(from, { text: `❌ Data item *${query}* tidak ditemukan di database.` });

        // --- LEVEL REQUIREMENT CHECK ---
        const userLevel = userData.level || 1;
        let reqLvl = 0;
        if (itemDetail.rarity === 'ULTRA_RARE') reqLvl = 25;
        else if (itemDetail.rarity === 'LEGENDARY') reqLvl = 45;
        else if (itemDetail.rarity === 'MYTHIC') reqLvl = 90; // MAX LEVEL REQUIREMENT

        if (userLevel < reqLvl) {
            return sock.sendMessage(from, { 
                text: `❌ *LEVEL TIDAK CUKUP* ❌\n\nItem *${itemDetail.name}* (${itemDetail.rarity}) membutuhkan minimal *Level ${reqLvl}* (MAX) untuk digunakan.\nLevelmu saat ini: *Level ${userLevel}*` 
            });
        }

        // Tentukan Slot
        let slot = '';
        if (['sword', 'axe', 'spear'].includes(itemDetail.type)) slot = 'weapon';
        else if (itemDetail.type === 'armor') slot = 'armor';
        else if (itemDetail.type === 'acc') slot = 'acc';
        else return sock.sendMessage(from, { text: '❌ Item ini tidak bisa dipakai (bukan senjata/zirah/aksesoris).' });

        const equipped = userData.equipped || { weapon: null, armor: null, acc: null };
        let msg = '';

        // 1. Jika sudah ada yang terpasang di slot tersebut, kembalikan ke inventory
        if (equipped[slot]) {
            const oldItemId = equipped[slot];
            const oldItemDetail = items.find(it => it.id === oldItemId);
            
            const oldIdx = inventory.findIndex(i => i.id === oldItemId);
            if (oldIdx > -1) {
                inventory[oldIdx].count += 1;
            } else {
                inventory.push({ id: oldItemId, count: 1 });
            }
            msg += `🔄 Melepas *${oldItemDetail ? oldItemDetail.name : slot}* ke inventory...\n`;
        }

        // 2. Kurangi jumlah item baru dari inventory
        inventory[foundIdx].count -= 1;
        if (inventory[foundIdx].count <= 0) {
            inventory.splice(foundIdx, 1);
        }

        // 3. Pasang Item Baru
        let updates = { 
            equipped: { ...equipped, [slot]: itemDetail.id },
            inventory: inventory
        };
        
        db.updateUser(sender, updates);

        const stats = calculateTotalStats({ ...userData, ...updates });

        // Calculate Stat Gained from the item
        const attr = itemDetail.attr || {};
        let statGains = [];
        if (attr.atk) statGains.push(`⚔️ *+${attr.atk.toLocaleString()} ATK*`);
        if (attr.def) statGains.push(`🛡️ *+${attr.def.toLocaleString()} DEF*`);
        if (attr.hp) statGains.push(`❤️ *+${attr.hp.toLocaleString()} HP*`);

        msg += `✅ Berhasil menggunakan *${itemDetail.name}*!\n`;
        if (statGains.length > 0) msg += `📈 Bonus: ${statGains.join(', ')}\n`;
        msg += `\n📊 *Stat Baru (Total):*\n`;
        msg += `⚔️ ATK: ${stats.atk.toLocaleString()}\n`;
        msg += `🛡️ DEF: ${stats.def.toLocaleString()}\n`;
        msg += `❤️ Max HP: ${stats.maxHp.toLocaleString()}`;

        await sock.sendMessage(from, { text: msg });
    }
};
