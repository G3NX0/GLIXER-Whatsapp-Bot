import { dungeonTiers } from '../lib/monsters.js';
import { getRandomDrop } from '../lib/items.js';
import { calculateTotalStats } from '../lib/rpg.js';
import { formatLife, processTurn, scaleMonsterStats } from '../lib/rpg_utils.js';
import { generateDungeonNarrative } from '../lib/narratives.js';

export default {
    name: 'dungeon',
    execute: async (sock, sender, args, { from, userData, db, pushName }) => {
        if (!userData.class) return sock.sendMessage(from, { text: `❌ Pilih Class dulu dengan *.startrpg*!` });
        if ((userData.hp || 100) < 40) return sock.sendMessage(from, { text: `⚠️ Kondisi fisik tidak memungkinkan untuk masuk Dungeon (Min 40 HP). Gunakan *.heal* terlebih dahulu.` });

        const now = Date.now();
        const cooldown = 15 * 60 * 1000; 
        if (userData.lastDungeon && now - userData.lastDungeon < cooldown) {
            const remaining = Math.ceil((cooldown - (now - userData.lastDungeon)) / (60 * 1000));
            return sock.sendMessage(from, { text: `🏰 *DUNGEON COOLDOWN*\n\nKembali dalam *${remaining} menit*.` });
        }

        const availableTiers = dungeonTiers.filter(t => userData.level >= t.minLvl);
        if (availableTiers.length === 0) return sock.sendMessage(from, { text: `❌ Belum ada Dungeon tersedia untuk level kamu!` });
        
        const currentTier = availableTiers[availableTiers.length - 1];
        const dungeon = currentTier.locations[Math.floor(Math.random() * currentTier.locations.length)];

        const totalStats = calculateTotalStats(userData);
        const enemy = scaleMonsterStats(dungeon, totalStats, userData.level, 0.7);
        const maxEShield = enemy.shield;

        const playerAtk = totalStats.atk;
        const playerDef = totalStats.def;
        
        let pHP = (userData.hp || totalStats.maxHp);
        let eHP = enemy.hp;
        let pShield = playerDef;
        let eShield = enemy.shield;
        
        let turn = 1;
        let battleHistory = [];

        while (pHP > 0 && eHP > 0 && turn <= 30) {
            // Player Turn
            const pRes = processTurn(playerAtk, enemy.def, eHP, eShield, 100000000000);
            eHP = pRes.newHP;
            eShield = pRes.newShield;
            battleHistory.push(`⚔️ *Rnd ${turn}:* Dealt *${pRes.totalDmg.toLocaleString()}* DMG${pRes.hitShield > 0 ? ` (🛡️ ${pRes.hitShield.toLocaleString()} hit)` : ''}`);

            if (eHP <= 0) break;

            // Enemy Turn
            const eRes = processTurn(enemy.atk, playerDef, pHP, pShield, 15000000);
            pHP = eRes.newHP;
            pShield = eRes.newShield;
            battleHistory.push(`👹 *Enemy:* Dealt *${eRes.totalDmg.toLocaleString()}* DMG${eRes.hitShield > 0 ? ` (🛡️ ${eRes.hitShield.toLocaleString()} hit)` : ''}`);

            if (pHP <= 0) break;
            turn++;
        }

        const victory = eHP <= 0;
        const escaped = !victory && pHP > 0; // Timeout — player survived
        const battleLog = battleHistory.slice(-8).join('\n');
        const narrative = generateDungeonNarrative(enemy.name, pushName, enemy.boss);

        if (victory) {
            const settings = db.getSettings();
            const event = settings.event || { multiplier: 1, type: 'all', active: false };

            let money = Math.floor(Math.random() * (dungeon.money[1] - dungeon.money[0])) + dungeon.money[0];
            let xp = Math.floor(Math.random() * (dungeon.xp[1] - dungeon.xp[0])) + dungeon.xp[0];

            // Apply Event Multiplier
            if (event.active) {
                if (event.type === 'xp' || event.type === 'all') xp = Math.floor(xp * event.multiplier);
                if (event.type === 'money' || event.type === 'all') money = Math.floor(money * event.multiplier);
            }
            const droppedItem = Math.random() < 0.15 ? getRandomDrop(userData.level >= 80 ? 'LEGENDARY' : (userData.level >= 50 ? 'ULTRA_RARE' : 'RARE'), true) : null;

            const latestUser = db.getUser(sender);
            db.updateUser(sender, { 
                money: (latestUser.money || 0) + money,
                xp: (latestUser.xp || 0) + xp,
                hp: Math.max(1, pHP),
                lastDungeon: now
            });
            if (droppedItem) db.addItem(sender, droppedItem.id, droppedItem.name, 1);
            db.updateQuestProgress(sender, 'dungeon', 1);

            const output = `🏰 *DUNGEON CLEAR* 🏰\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `┃ 👤 *Hero:* ${pushName}\n` +
                `┃ 🏰 *Area:* ${enemy.name}\n` +
                `┃ 👹 *Boss:* ${enemy.boss}\n` +
                `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
                `${narrative}\n\n` +
                `📊 *FINAL STATUS:*\n` +
                `👤 *Hero:* \n${formatLife(pHP, totalStats.maxHp, pShield, playerDef, false)}\n\n` +
                `👹 *Boss:* \n${formatLife(eHP, enemy.hp, eShield, maxEShield, true)}\n\n` +
                `📜 *COMBAT LOG:*\n${battleLog}\n\n` +
                `🎁 *LOOT SECURED*\n` +
                `╭──────────────────────────╮\n` +
                `│ 💰 *Money:* $${money.toLocaleString()}\n` +
                `│ 📈 *XP:* +${xp.toLocaleString()}\n` +
                (droppedItem ? `│ ✨ *Drop:* ${droppedItem.name}\n` : '') +
                `╰──────────────────────────╯`;
            
            await sock.sendMessage(from, { text: output });
        } else if (escaped) {
            db.updateUser(sender, { hp: Math.max(1, Math.floor(pHP * 0.7)), lastDungeon: now });
            const output = `🌫️ *DUNGEON ESCAPED* 🌫️\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `┃ 👤 *Hero:* ${pushName}\n` +
                `┃ 🏰 *Area:* ${enemy.name}\n` +
                `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
                `_${pushName} kehabisan tenaga dan berhasil melarikan diri!_\n\n` +
                `📊 *FINAL STATUS:*\n` +
                `👤 *Hero:* \n${formatLife(pHP, totalStats.maxHp, pShield, playerDef, false)}\n\n` +
                `⚠️ *RESULT:* Tidak ada reward. HP berkurang 30%.`;
            await sock.sendMessage(from, { text: output });
        } else {
            const latestUser = db.getUser(sender);
            const loss = Math.min(Math.floor((latestUser.money || 0) * 0.1), 15000000); 
            db.updateUser(sender, { money: Math.max(0, (latestUser.money || 0) - loss), hp: 1, lastDungeon: now });

            const output = `💀 *DUNGEON FAILED* 💀\n` +
                `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
                `┃ 👤 *Hero:* ${pushName}\n` +
                `┃ 🏰 *Area:* ${enemy.name}\n` +
                `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
                `📊 *FINAL STATUS:*\n` +
                `👤 *Hero:* \n${formatLife(pHP, totalStats.maxHp, pShield, playerDef, false)}\n\n` +
                `👹 *Boss:* \n${formatLife(eHP, enemy.hp, eShield, maxEShield, true)}\n\n` +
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
