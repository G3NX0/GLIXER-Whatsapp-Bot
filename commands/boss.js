import { bosses } from '../lib/monsters.js';
import { items } from '../lib/items.js';
import { BOSS_NARRATIVES } from '../lib/bossNarratives.js';
import { calculateTotalStats } from '../lib/rpg.js';
import { formatLife, processTurn, scaleMonsterStats } from '../lib/rpg_utils.js';

export default {
    name: 'boss',
    execute: async (sock, sender, args, { from, userData, db, pushName }) => {
        if (!userData.class) return sock.sendMessage(from, { text: `❌ Daftar dulu!` });
        if (userData.level < 10) return sock.sendMessage(from, { text: `⚠️ Minimal Level 10 untuk World Boss!` });
        
        const now = Date.now();
        const cooldown = 6 * 60 * 60 * 1000; 
        if (userData.lastBoss && now - userData.lastBoss < cooldown && !args.includes('--force')) {
            const rem = Math.ceil((cooldown - (now - userData.lastBoss)) / (60 * 1000));
            return sock.sendMessage(from, { text: `👹 Boss sedang memulihkan diri. Tunggu *${rem} menit* lagi.` });
        }

        const rand = Math.random() * 100;
        let cumulative = 0;
        let bossData;
        for (const b of bosses) {
            cumulative += b.weight;
            if (rand <= cumulative) {
                bossData = b;
                break;
            }
        }
        if (!bossData) bossData = bosses[0];

        const totalStats = calculateTotalStats(userData);
        const boss = scaleMonsterStats(bossData, totalStats, userData.level, 2.0); // World Boss is hardest
        const maxBShield = boss.shield;

        const playerAtk = totalStats.atk;
        const playerDef = totalStats.def;

        const phrases = BOSS_NARRATIVES[boss.name] || BOSS_NARRATIVES["🔥 INFERNO DRAGON"];

        const { applyCombatEffects } = await import('../lib/rpg.js');
        let pHP = (userData.hp || totalStats.maxHp);
        let bHP = boss.hp;
        let pShield = playerDef;
        let bShield = boss.shield;
        
        let turn = 1;
        let battleHistory = [];

        while (pHP > 0 && bHP > 0 && turn <= 40) {
            // Player Turn
            const pRes = processTurn(playerAtk, boss.def, bHP, bShield, 500000000000);
            bHP = pRes.newHP;
            bShield = pRes.newShield;

            const pPhrase = phrases.playerAtk[Math.floor(Math.random() * phrases.playerAtk.length)];
            let pLog = `⚔️ *Turn ${turn}:* ${pPhrase}\n└ 💥 *- ${pRes.totalDmg.toLocaleString()}*`;
            if (pRes.hitShield > 0) pLog += ` (🛡️ ${pRes.hitShield.toLocaleString()} absorbed)`;
            battleHistory.push(pLog);

            if (bHP <= 0) break;

            // Boss Turn
            const bRes = processTurn(boss.atk, playerDef, pHP, pShield, 100000000);
            pHP = bRes.newHP;
            pShield = bRes.newShield;

            const bPhrase = phrases.bossAtk[Math.floor(Math.random() * phrases.bossAtk.length)];
            let bLog = `👹 *Boss:* ${bPhrase}\n└ 💔 *- ${bRes.totalDmg.toLocaleString()}*`;
            if (bRes.hitShield > 0) bLog += ` (🛡️ ${bRes.hitShield.toLocaleString()} absorbed)`;
            battleHistory.push(bLog);

            if (pHP <= 0) break;
            turn++;
        }

        const victory = bHP <= 0;
        const battleLog = battleHistory.slice(-10).join('\n\n');
        const narrative = `_Seluruh dunia bergetar saat *${pushName}* menantang entitas kosmik *${boss.name}*. Pertempuran ini akan tercatat dalam sejarah!_`;

        if (victory) {
            const settings = db.getSettings();
            const event = settings.event || { multiplier: 1, type: 'all', active: false };

            let money = Math.floor(Math.random() * (boss.rewards[1] - boss.rewards[0])) + boss.rewards[0];
            let xp = 10000 + (userData.level * 1000);

            // Apply Event Multiplier
            if (event.active) {
                if (event.type === 'xp' || event.type === 'all') xp = Math.floor(xp * event.multiplier);
                if (event.type === 'money' || event.type === 'all') money = Math.floor(money * event.multiplier);
            }
            const mythicItems = items.filter(it => it.rarity === 'MYTHIC' && !it.shop);
            const droppedItem = Math.random() < 0.25 ? mythicItems[Math.floor(Math.random() * mythicItems.length)] : null;

            const latestUser = db.getUser(sender);
            db.updateUser(sender, { 
                money: (latestUser.money || 0) + money,
                xp: (latestUser.xp || 0) + xp,
                lastBoss: now,
                hp: Math.max(1, pHP)
            });
            if (droppedItem) db.addItem(sender, droppedItem.id, droppedItem.name, 1);

            const output = `🏆 *WORLD BOSS DEFEATED* 🏆\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `┃ 👤 *Hero:* ${pushName}\n` +
                `┃ 👹 *Boss:* ${boss.name}\n` +
                `┃ ⏳ *Duration:* ${turn} Rounds\n` +
                `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
                `${narrative}\n\n` +
                `📊 *FINAL STATUS:*\n` +
                `👤 *Hero:* \n${formatLife(pHP, totalStats.maxHp, pShield, playerDef, false)}\n\n` +
                `👹 *Boss:* \n${formatLife(bHP, boss.hp, bShield, maxBShield, true)}\n\n` +
                `📜 *COMBAT LOG:*\n${battleLog}\n\n` +
                `🎁 *LOOT SECURED*\n` +
                `╭──────────────────────────╮\n` +
                `│ 💰 *Money:* $${money.toLocaleString()}\n` +
                `│ 📈 *XP:* +${xp.toLocaleString()}\n` +
                (droppedItem ? `│ ✨ *Drop:* ${droppedItem.name}\n` : '') +
                `╰──────────────────────────╯`;
            
            await sock.sendMessage(from, { text: output });
        } else {
            const latestUser = db.getUser(sender);
            const penalty = Math.min(Math.floor((latestUser.money || 0) * 0.1), 50000000); 
            db.updateUser(sender, { money: Math.max(0, (latestUser.money || 0) - penalty), hp: 1, lastBoss: now });

            const output = `💀 *WORLD BOSS DEFEATED YOU* 💀\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `┃ 👤 *Hero:* ${pushName}\n` +
                `┃ 👹 *Boss:* ${boss.name}\n` +
                `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
                `📊 *FINAL STATUS:*\n` +
                `👤 *Hero:* \n${formatLife(pHP, totalStats.maxHp, pShield, playerDef, false)}\n\n` +
                `👹 *Boss:* \n${formatLife(bHP, boss.hp, bShield, maxBShield, true)}\n\n` +
                `📜 *FINAL MOMENT:*\n${battleLog}\n\n` +
                `❌ *RESULTS*\n` +
                `╭──────────────────────────╮\n` +
                `│ 📉 *Penalty:* -$${penalty.toLocaleString()}\n` +
                `│ 🩹 *Condition:* Critical (1 HP)\n` +
                `╰──────────────────────────╯`;

            await sock.sendMessage(from, { text: output });
        }
    }
};
