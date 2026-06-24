import { items } from '../lib/items.js';

export default {
    name: 'enhance',
    execute: async (sock, sender, args, { from, userData, db }) => {
        const type = args[0]?.toLowerCase(); // weapon, armor, acc, all
        const validTypes = ['weapon', 'armor', 'acc'];

        if (!type || (!validTypes.includes(type) && type !== 'all')) {
            return sock.sendMessage(from, { text: `⚠️ *FORMAT SALAH*\n\nGunakan: *.enhance [weapon/armor/acc/all]*\n\n📊 *STATUS ENHANCE:*
⚔️ Weapon: Lvl ${userData.enhancements?.weapon || 0}
🛡️ Armor: Lvl ${userData.enhancements?.armor || 0}
💍 Acc: Lvl ${userData.enhancements?.acc || 0}` });
        }

        const enhancements = userData.enhancements || { weapon: 0, armor: 0, acc: 0 };
        const typesToProcess = type === 'all' ? validTypes : [type];
        
        let inventory = [...(userData.inventory || [])];
        let currentMoney = userData.money;
        let results = [];
        let anyChange = false;

        for (const targetType of typesToProcess) {
            const currentLvl = enhancements[targetType] || 0;
            
            // Skip if max level
            if (currentLvl >= 90) {
                if (type !== 'all') return sock.sendMessage(from, { text: `✨ *${targetType.toUpperCase()}* sudah mencapai level maksimal (90)!` });
                continue;
            }

            const tier = Math.min(10, Math.floor(currentLvl / 10) + 1);
            // Cari material yang spesifik untuk tipe item (weapon/armor/acc) dan tier-nya
            const material = items.find(it => it.type === 'material' && it.attr.tier === tier && it.attr.category === targetType);
            
            if (!material) {
                if (type !== 'all') return sock.sendMessage(from, { text: `❌ Material Tier ${tier} belum tersedia!` });
                continue;
            }

            const coinCost = (currentLvl + 1) * 50;
            const matRequired = 1;
            const matIdx = inventory.findIndex(i => i.id === material.id);

            // Check if can afford
            if (matIdx === -1 || inventory[matIdx].count < matRequired || currentMoney < coinCost) {
                if (type !== 'all') {
                    const reason = currentMoney < coinCost ? `Coins tidak cukup (Butuh ${coinCost})` : `Material ${material.name} tidak cukup`;
                    return sock.sendMessage(from, { text: `❌ *GAGAL* ❌\n\n${reason}` });
                }
                continue;
            }

            // --- DYNAMIC SUCCESS CHANCE (V4.3.0) ---
            // Formula diperbaiki agar lebih adil sesuai tipe item
            let baseChance = 100;
            if (targetType === 'weapon') baseChance = 95; // Weapon lebih sulit (high risk)
            if (targetType === 'armor') baseChance = 100;
            if (targetType === 'acc') baseChance = 110; // Acc paling mudah

            // Decay Curve: Mengurangi persentase seiring kenaikan level
            // Lvl 0: ~100%, Lvl 45: ~50%, Lvl 90: ~10%
            let successChance = Math.max(5, baseChance - (currentLvl * 1.1));
            
            // --- GOD MODE OVERRIDE ---
            // Jika dalam God Mode, persentase keberhasilan mutlak 100%
            if (userData.godMode) successChance = 100;

            const isSuccess = Math.random() * 100 <= successChance;

            // Deduct
            currentMoney -= coinCost;
            inventory[matIdx].count -= matRequired;
            if (inventory[matIdx].count <= 0) inventory.splice(matIdx, 1);

            if (isSuccess) {
                enhancements[targetType] = currentLvl + 1;
                results.push(`✅ *${targetType.toUpperCase()}*: Lvl ${currentLvl} ➔ ${currentLvl + 1}`);
            } else {
                results.push(`❌ *${targetType.toUpperCase()}*: Gagal (Tetap Lvl ${currentLvl})`);
            }
            anyChange = true;
        }

        if (!anyChange) {
            return sock.sendMessage(from, { text: `❌ *TIDAK ADA PROSES* ❌\n\nPastikan level belum Max (90), Coins cukup, dan kamu punya Material Tier yang sesuai.` });
        }

        // Update DB
        db.updateUser(sender, { 
            money: currentMoney, 
            inventory: inventory.filter(it => it.count > 0),
            enhancements 
        });

        const resultText = `⚒️ *ENHANCE REPORT* ⚒️\n\n${results.join('\n')}\n\n💰 Sisa Coins: *${currentMoney.toLocaleString()}*`;
        await sock.sendMessage(from, { text: resultText });
    }
};
