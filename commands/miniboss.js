import { getRandomDrop } from '../lib/items.js';
import { calculateTotalStats, applyCombatEffects } from '../lib/rpg.js';
import { BOSS_NARRATIVES } from '../lib/bossNarratives.js';
import { formatLife, processTurn, scaleMonsterStats } from '../lib/rpg_utils.js';

export default {
    name: 'miniboss',
    execute: async (sock, sender, args, { from, userData, db, pushName }) => {
        if (!userData.class) return sock.sendMessage(from, { text: `❌ Pilih Class dulu dengan *.startrpg*!` });
        
        const now = Date.now();
        const cooldown = 30 * 60 * 1000; 
        if (userData.lastMiniboss && now - userData.lastMiniboss < cooldown) {
            const rem = Math.ceil((cooldown - (now - userData.lastMiniboss)) / (60 * 1000));
            return sock.sendMessage(from, { text: `🛡️ *RECOVERY MODE*\n\nTubuhmu masih dalam pemulihan. Tunggu *${rem} menit* lagi.` });
        }

        const totalStats = calculateTotalStats(userData);
        const playerAtk = totalStats.atk;
        const playerDef = totalStats.def;

        // Progressive Stats
        const baseBosses = [
            { name: "💧 Slime King", hp: 1500, atk: 45, def: 15, reward: [800, 2500], xp: 500 },
            { name: "🐺 Alpha Wolf", hp: 12000, atk: 250, def: 80, reward: [4500, 12000], xp: 1200 },
            { name: "🧟 Hobgoblin Chief", hp: 150000, atk: 2500, def: 800, reward: [25000, 65000], xp: 4500 },
            { name: "💀 Skeleton Captain", hp: 2500000, atk: 35000, def: 12000, reward: [85000, 250000], xp: 12000 },
            { name: "🕷️ Broodmother", hp: 15000000, atk: 180000, def: 65000, reward: [250000, 650000], xp: 45000 },
            { name: "🧛 Vampire Squire", hp: 85000000, atk: 1200000, def: 450000, reward: [850000, 1800000], xp: 120000 },
            { name: "👹 Oni Master", hp: 350000000, atk: 8500000, def: 1200000, reward: [2500000, 6500000], xp: 450000 },
            { name: "🏛️ Golem Guardian", hp: 1200000000, atk: 25000000, def: 5500000, reward: [8500000, 18000000], xp: 1200000 },
            { name: "🐉 Elder Drake", hp: 4500000000, atk: 85000000, def: 18000000, reward: [25000000, 55000000], xp: 4500000 },
            { name: "🌌 Void Sentinel", hp: 12000000000, atk: 250000000, def: 45000000, reward: [55000000, 150000000], xp: 12000000 }
        ];

        const lvlIdx = Math.floor(userData.level / 10);
        const startIndex = Math.max(0, lvlIdx - 1);
        const endIndex = Math.min(baseBosses.length - 1, lvlIdx + 1);
        const possibleBosses = baseBosses.slice(startIndex, endIndex + 1);
        const bossData = possibleBosses[Math.floor(Math.random() * possibleBosses.length)];

        const boss = scaleMonsterStats(bossData, totalStats, userData.level, 1.0);
        const maxBShield = boss.shield;

        let pHP = (userData.hp || totalStats.maxHp);
        let bHP = boss.hp;
        let pShield = playerDef; // Player Shield = DEF
        let bShield = boss.shield;
        
        let turn = 1;
        let battleHistory = [];
        
        const bossKey = Object.keys(BOSS_NARRATIVES).find(k => boss.name.includes(k.split(' ').slice(1).join(' '))) || "🔥 INFERNO DRAGON";
        const narratives = BOSS_NARRATIVES[bossKey] || BOSS_NARRATIVES["🔥 INFERNO DRAGON"];

        while (pHP > 0 && bHP > 0 && turn <= 40) {
            // Player Turn
            const pRes = processTurn(playerAtk, boss.def, bHP, bShield, 100000000000);
            bHP = pRes.newHP;
            bShield = pRes.newShield;

            const pAction = narratives.playerAtk[Math.floor(Math.random() * narratives.playerAtk.length)];
            let pLog = `⚔️ *Turn ${turn}:* ${pAction}\n└ 💥 *- ${pRes.totalDmg.toLocaleString()}*`;
            if (pRes.hitShield > 0) pLog += ` (🛡️ ${pRes.hitShield.toLocaleString()} absorbed)`;
            battleHistory.push(pLog);

            if (bHP <= 0) break;

            // Boss Turn
            const bRes = processTurn(boss.atk, playerDef, pHP, pShield, 15000000);
            pHP = bRes.newHP;
            pShield = bRes.newShield;

            const bAction = narratives.bossAtk[Math.floor(Math.random() * narratives.bossAtk.length)];
            let bLog = `👹 *Boss:* ${bAction}\n└ 💔 *- ${bRes.totalDmg.toLocaleString()}*`;
            if (bRes.hitShield > 0) bLog += ` (🛡️ ${bRes.hitShield.toLocaleString()} absorbed)`;
            battleHistory.push(bLog);

            if (pHP <= 0) break;
            turn++;
        }

        const victory = bHP <= 0;
        const escaped = !victory && pHP > 0; // Timeout — player survived
        const battleLog = battleHistory.slice(-8).join('\n\n');
        const narrative = `_${pushName} memasuki wilayah terlarang dan berhadapan langsung dengan kekuatan murni dari *${boss.name}*!_`;

        if (victory) {
            const settings = db.getSettings();
            const event = settings.event || { multiplier: 1, type: 'all', active: false };

            let money = Math.floor(boss.reward[0] + Math.random() * (boss.reward[1] - boss.reward[0]));
            let xp = boss.xp;

            // Apply Event Multiplier
            if (event.active) {
                if (event.type === 'xp' || event.type === 'all') xp = Math.floor(xp * event.multiplier);
                if (event.type === 'money' || event.type === 'all') money = Math.floor(money * event.multiplier);
            }
            const drop = getRandomDrop(userData.level >= 80 ? 'LEGENDARY' : 'ULTRA_RARE', true);

            db.updateUser(sender, {
                money: (userData.money || 0) + money,
                xp: (userData.xp || 0) + xp,
                hp: Math.max(1, pHP),
                lastMiniboss: now
            });
            if (drop) db.addItem(sender, drop.id, drop.name, 1);
            db.updateQuestProgress(sender, 'miniboss', 1);

            const output = `🏆 *MINI BOSS DEFEATED* 🏆\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `┃ 👤 *Hero:* ${pushName}\n` +
                `┃ 👹 *Boss:* ${boss.name}\n` +
                `┃ ⏳ *Rounds:* ${turn}\n` +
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
                (drop ? `│ ✨ *Drop:* ${drop.name}\n` : '') +
                `╰──────────────────────────╯`;
            
            await sock.sendMessage(from, { text: output });
        } else if (escaped) {
            db.updateUser(sender, { hp: Math.max(1, Math.floor(pHP * 0.6)), lastMiniboss: now });
            const output = `🌫️ *MINI BOSS ESCAPED* 🌫️\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `┃ 👤 *Hero:* ${pushName}\n` +
                `┃ 👹 *Boss:* ${boss.name}\n` +
                `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
                `_${pushName} berhasil kabur dari amukan ${boss.name}!_\n\n` +
                `📊 *FINAL STATUS:*\n` +
                `👤 *Hero:* \n${formatLife(pHP, totalStats.maxHp, pShield, playerDef, false)}\n\n` +
                `⚠️ *RESULT:* Tidak ada reward. HP berkurang 40%.`;
            await sock.sendMessage(from, { text: output });
        } else {
            const latestUser = db.getUser(sender);
            const loss = Math.min(Math.floor((latestUser.money || 0) * 0.1), 25000000); 
            db.updateUser(sender, { money: Math.max(0, (latestUser.money || 0) - loss), hp: 1, lastMiniboss: now });

            const output = `💀 *DEFEAT BY MINI BOSS* 💀\n` +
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
                `│ 📉 *Penalty:* -$${loss.toLocaleString()}\n` +
                `│ 🩹 *Condition:* Critical (1 HP)\n` +
                `╰──────────────────────────╯`;
            
            await sock.sendMessage(from, { text: output });
        }
    }
};
