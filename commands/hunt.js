import { regions } from '../lib/monsters.js';
import { getRandomDrop } from '../lib/items.js';
import { generateHuntNarrative } from '../lib/narratives.js';
import { calculateTotalStats } from '../lib/rpg.js';
import { formatLife, processTurn, scaleMonsterStats } from '../lib/rpg_utils.js';

export default {
    name: 'hunt',
    execute: async (sock, sender, args, { from, userData, db, pushName }) => {
        if (!userData.class) return sock.sendMessage(from, { text: `❌ Pilih Class dulu dengan *.startrpg*!` });
        if ((userData.hp || 100) <= 5) return sock.sendMessage(from, { text: `💀 Kondisi fisik terlalu lemah untuk berburu. Gunakan *.heal* terlebih dahulu.` });

        const now = Date.now();
        const cooldown = 10 * 1000; 
        if (userData.lastHunt && now - userData.lastHunt < cooldown) return;

        const region = regions.filter(r => userData.level >= r.minLvl).pop() || regions[0];
        const monsterData = region.monsters[Math.floor(Math.random() * region.monsters.length)];

        const totalStats = calculateTotalStats(userData);
        const monster = scaleMonsterStats(monsterData, totalStats, userData.level, 0.5);
        const maxMShield = monster.shield;

        const playerAtk = totalStats.atk;
        const playerDef = totalStats.def;
        
        let pHP = (userData.hp || totalStats.maxHp);
        let mHP = monster.hp;
        let pShield = playerDef;
        let mShield = monster.shield;
        
        let turn = 1;
        let battleHistory = [];

        while (pHP > 0 && mHP > 0 && turn <= 25) {
            // Player Turn
            const pRes = processTurn(playerAtk, monster.def, mHP, mShield, 100000000000);
            mHP = pRes.newHP;
            mShield = pRes.newShield;
            battleHistory.push(`⚔️ *Turn ${turn}:* Dealt *${pRes.totalDmg.toLocaleString()}* DMG${pRes.hitShield > 0 ? ` (🛡️ hit)` : ''}`);

            if (mHP <= 0) break;

            // Monster Turn
            const mRes = processTurn(monster.atk, playerDef, pHP, pShield, 5000000);
            pHP = mRes.newHP;
            pShield = mRes.newShield;
            battleHistory.push(`👹 *Monster:* Dealt *${mRes.totalDmg.toLocaleString()}* DMG${mRes.hitShield > 0 ? ` (🛡️ hit)` : ''}`);

            if (pHP <= 0) break;
            turn++;
        }

        const victory = mHP <= 0;
        const escaped = !victory && pHP > 0; // Player survived timeout (escaped)
        const defeated = !victory && pHP <= 0; // Player truly died
        const battleLog = battleHistory.slice(-6).join('\n');

        if (victory) {
            const settings = db.getSettings();
            const event = settings.event || { multiplier: 1, type: 'all', active: false };
            
            let rawXP = Math.floor(Math.random() * (monsterData.xp[1] - monsterData.xp[0] + 1)) + monsterData.xp[0];
            let rawMoney = Math.floor(Math.random() * (monsterData.money[1] - monsterData.money[0] + 1)) + monsterData.money[0];

            // Apply Event Multiplier
            if (event.active) {
                if (event.type === 'xp' || event.type === 'all') rawXP = Math.floor(rawXP * event.multiplier);
                if (event.type === 'money' || event.type === 'all') rawMoney = Math.floor(rawMoney * event.multiplier);
            }
            const droppedItem = Math.random() < 0.10 ? getRandomDrop(userData.level >= 80 ? 'ULTRA_RARE' : (userData.level >= 40 ? 'RARE' : 'UNCOMMON'), true) : null;

            const latestUser = db.getUser(sender);
            db.updateUser(sender, { 
                money: (latestUser.money || 0) + rawMoney,
                xp: (latestUser.xp || 0) + rawXP,
                hp: Math.max(1, pHP),
                lastHunt: now
            });
            if (droppedItem) db.addItem(sender, droppedItem.id, droppedItem.name, 1);
            db.updateQuestProgress(sender, 'hunt', 1);

            const narrative = generateHuntNarrative(region.name, pushName, monster.name);
            const persona = db.getPersona(from);
            const { personaResponse } = await import('../lib/utils.js');
            const comment = personaResponse(`Berhasil mengalahkan ${monster.name}!`, persona, 'success');

            const output = `⚔️ *HUNT SUCCESS* ⚔️\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `┃ 👤 *Hero:* ${pushName}\n` +
                `┃ 👹 *Target:* ${monster.name}\n` +
                `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
                `${narrative}\n\n` +
                `📊 *FINAL STATUS:*\n` +
                `👤 *Hero:* \n${formatLife(pHP, totalStats.maxHp, pShield, playerDef, false)}\n` +
                `👹 *Monster:* \n${formatLife(mHP, monster.hp, mShield, maxMShield, true)}\n\n` +
                `📜 *COMBAT HIGHLIGHTS:*\n${battleLog}\n\n` +
                `🎁 *LOOT SECURED*\n` +
                `╭──────────────────────────╮\n` +
                `│ 💰 *Gold:* $${rawMoney.toLocaleString()}\n` +
                `│ 📈 *XP:* +${rawXP.toLocaleString()}\n` +
                (droppedItem ? `│ ✨ *Drop:* ${droppedItem.name}\n` : '') +
                `╰──────────────────────────╯\n\n` +
                `💬 *Bot Comment:* _${comment}_`;

            await sock.sendMessage(from, { text: output });
        } else if (escaped) {
            // Timeout: player survived but monster too — escape with minor injury
            db.updateUser(sender, { hp: Math.max(1, Math.floor(pHP * 0.7)), lastHunt: now });

            const output = `🌫️ *ESCAPED* 🌫️\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `┃ 👤 *Hero:* ${pushName}\n` +
                `┃ 👹 *Target:* ${monster.name}\n` +
                `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
                `_Pertempuran berlangsung terlalu lama, ${pushName} berhasil kabur!_\n\n` +
                `📊 *FINAL STATUS:*\n` +
                `👤 *Hero:* \n${formatLife(pHP, totalStats.maxHp, pShield, playerDef, false)}\n` +
                `👹 *Monster:* \n${formatLife(mHP, monster.hp, mShield, maxMShield, true)}\n\n` +
                `⚠️ *RESULT:* Tidak ada reward. HP berkurang 30%.`;

            await sock.sendMessage(from, { text: output });
        } else {
            // Truly defeated
            const latestUser = db.getUser(sender);
            const penalty = Math.min(Math.floor((latestUser.money || 0) * 0.05), 500000);
            db.updateUser(sender, { money: Math.max(0, (latestUser.money || 0) - penalty), hp: 1, lastHunt: now });

            const persona = db.getPersona(from);
            const { personaResponse } = await import('../lib/utils.js');
            const comment = personaResponse(`Kamu dikalahkan oleh ${monster.name}!`, persona, 'failure');

            const output = `💀 *HUNT FAILED* 💀\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `┃ 👤 *Hero:* ${pushName}\n` +
                `┃ 👹 *Target:* ${monster.name}\n` +
                `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
                `📊 *FINAL STATUS:*\n` +
                `👤 *Hero:* \n${formatLife(pHP, totalStats.maxHp, pShield, playerDef, false)}\n` +
                `👹 *Monster:* \n${formatLife(mHP, monster.hp, mShield, maxMShield, true)}\n\n` +
                `📜 *FINAL MOMENT:*\n${battleLog}\n\n` +
                `❌ *RESULTS*\n` +
                `╭──────────────────────────╮\n` +
                `│ 📉 *Penalty:* -$${penalty.toLocaleString()}\n` +
                `│ 🩹 *Condition:* Critical (1 HP)\n` +
                `╰──────────────────────────╯\n\n` +
                `💬 *Bot Comment:* _${comment}_`;

            await sock.sendMessage(from, { text: output });
        }
    }
};
