import { items, RARITY, getRandomDrop } from '../lib/items.js';

export default {
    name: 'gacha',
    execute: async (sock, sender, args, { from, userData, db, command, pushName, msg }) => {
        // Cari angka di antara argumen (mendukung '10', '10x', 'x10')
        let countArg = args.find(a => /[0-9]/.test(a));
        let count = countArg ? parseInt(countArg.replace(/[^0-9]/g, '')) : 1;
        
        // Safety cap at 10,000 to prevent performance issues
        if (count > 100) count = 100;
        if (count < 1) count = 1;

        const baseCost = 50000;
        const totalCost = Number(baseCost * count);
        
        // RE-FETCH LATEST DATA to prevent race conditions
        const latestUser = db.getUser(sender);
        const userMoney = Number(latestUser.money || 0);

        if (userMoney < totalCost || isNaN(totalCost)) {
            return sock.sendMessage(from, { text: `❌ *SALDO TIDAK CUKUP* ❌\n\nBiaya Gacha RPG (x${count}): *$${totalCost.toLocaleString()}*\nSaldomu: *$${userMoney.toLocaleString()}*` });
        }

        // Kurangi uang SEBELUM proses gacha
        const newBalance = userMoney - totalCost;
        db.updateUser(sender, { money: newBalance });
        
        await sock.sendMessage(from, { react: { text: '🎰', key: msg.key } });

        let rarityCounts = {};
        let gainedMap = {}; // Optimized item grouping

        for (let i = 0; i < count; i++) {
            let item;
            
            // --- SECRET OWNER LUCK ---
            if (latestUser.mythicLuck) {
                const mythicItems = items.filter(it => it.rarity === 'MYTHIC');
                item = mythicItems[Math.floor(Math.random() * mythicItems.length)];
            } else {
                item = getRandomDrop(undefined, true); 
            }
            
            if (!item) continue;

            const rarity = item.rarity;
            rarityCounts[rarity] = (rarityCounts[rarity] || 0) + 1;
            
            if (gainedMap[item.id]) {
                gainedMap[item.id].count++;
            } else {
                gainedMap[item.id] = { id: item.id, name: item.name, count: 1, rarity: item.rarity };
            }
        }

        const inventory = userData.inventory || [];
        Object.values(gainedMap).forEach(gItem => {
            const invIdx = inventory.findIndex(i => i.id === gItem.id);
            if (invIdx !== -1) {
                inventory[invIdx].count = (parseInt(inventory[invIdx].count) || 0) + gItem.count;
            } else {
                inventory.push({ id: gItem.id, name: gItem.name, count: gItem.count });
            }
        });
        
        db.updateUser(sender, { inventory });
        db.updateQuestProgress(sender, 'gacha', count);

        let resultMsg = `╭─── 🎰 *GACHA RPG x${count}* ───\n`;
        resultMsg += `│ 👤 *User:* ${pushName}\n`;
        
        if (count > 10) {
            // Summary Mode for more than 10x
            resultMsg += `│ 📊 *STATISTIK PULL:*\n`;
            Object.keys(RARITY).forEach(r => {
                if (rarityCounts[r]) {
                    resultMsg += `│ ${RARITY[r].emoji} ${RARITY[r].name}: *${rarityCounts[r]}x*\n`;
                }
            });
            
            // Highlight Mythics if any
            const mythics = Object.values(gainedMap).filter(it => it.rarity === 'MYTHIC');
            if (mythics.length > 0) {
                resultMsg += `│\n│ ✨ *MYTHIC ITEMS:* \n`;
                mythics.forEach(m => resultMsg += `│ 🔴 *${m.name}* (x${m.count})\n`);
            }
        } else {
            // Detailed Mode
            const gainedList = Object.values(gainedMap);
            let itemSummary = gainedList.map(it => `• ${RARITY[it.rarity].emoji} *${it.name}* (x${it.count})`).join('\n');
            resultMsg += `│ 🎁 *Items Gained:*\n${itemSummary}\n`;
        }
        
        resultMsg += `│ \n│ *Total Cost:* $${totalCost.toLocaleString()}\n`;
        resultMsg += `╰─────────────────────`;

        // --- Apply Persona (Phase 13) ---
        const persona = db.getPersona(from);
        const { personaResponse } = await import('../lib/utils.js');
        
        // Determine Quality for Persona Context
        const hasMythic = rarityCounts['MYTHIC'] > 0;
        const hasUltraRare = rarityCounts['ULTRA_RARE'] > 0;
        const mainRarity = Object.values(gainedMap)[0]?.rarity || 'COMMON';
        
        let comment = personaResponse(hasMythic ? "Dapet Mythic!!" : (hasUltraRare ? "Wuih, Ultra Rare!" : `Dapet ${mainRarity}`), persona, 'gacha');

        resultMsg += `\n\n💬 *Bot Comment:* _${comment}_`;

        await sock.sendMessage(from, { text: resultMsg }, { quoted: msg });
    }
};
