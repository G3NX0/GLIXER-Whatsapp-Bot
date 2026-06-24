import { calculateTotalStats } from '../lib/rpg.js';
import { formatLife, processTurn } from '../lib/rpg_utils.js';

/**
 * .accept - Menerima tantangan duel PvP
 */
export default {
    name: 'accept',
    groupOnly: true,
    execute: async (sock, sender, args, { from, db, pushName, sessions }) => {
        if (!sessions.duel) sessions.duel = new Map();
        const request = sessions.duel.get(sender);

        if (!request) {
            return sock.sendMessage(from, { text: '❌ Tidak ada tantangan duel yang perlu diterima saat ini.' });
        }

        const challenger = request.challenger;
        sessions.duel.delete(sender);

        const userDataA = db.getUser(challenger);
        const userDataB = db.getUser(sender);
        
        const statsA = calculateTotalStats(userDataA);
        const statsB = calculateTotalStats(userDataB);

        if (userDataA.hp <= 5) return sock.sendMessage(from, { text: `❌ Penantang (@${challenger.split('@')[0]}) sedang sekarat! Pertarungan dibatalkan.` });
        if (userDataB.hp <= 5) return sock.sendMessage(from, { text: '❌ Anda sedang sekarat! Gunakan Potion dulu.' });

        // --- SIMULASI BATTLE PVP ---
        let hpA = (userDataA.hp || statsA.maxHp), hpB = (userDataB.hp || statsB.maxHp);
        let shA = statsA.def, shB = statsB.def; // Default Shield = Def
        
        let turn = 1;
        let battleHistory = [];
        const battleActions = ["menebas", "menghantam", "menikam", "menyerang", "menendang"];

        const divisor = 25000000; // PvP specific scaling

        // Randomize First Turn
        let attacker = Math.random() < 0.5 ? 'A' : 'B';
        
        while (hpA > 0 && hpB > 0 && turn <= 15) {
            if (attacker === 'A') {
                // Turn A (Challenger)
                const pA = processTurn(statsA.atk, statsB.def, hpB, shB, divisor);
                hpB = pA.newHP;
                shB = pA.newShield;
                
                const actionA = battleActions[Math.floor(Math.random() * battleActions.length)];
                battleHistory.push(`🗡️ *R${turn}:* @${challenger.split('@')[0]} ${actionA}! (-${pA.totalDmg.toLocaleString()} HP)`);

                if (hpB <= 0) break;
                attacker = 'B';
            } else {
                // Turn B (Defender)
                const pB = processTurn(statsB.atk, statsA.def, hpA, shA, divisor);
                hpA = pB.newHP;
                shA = pB.newShield;

                const actionB = battleActions[Math.floor(Math.random() * battleActions.length)];
                battleHistory.push(`🛡️ *R${turn}:* @${sender.split('@')[0]} membalas! (-${pB.totalDmg.toLocaleString()} HP)`);

                if (hpA <= 0) break;
                attacker = 'A';
            }
            
            if (turn % 2 === 0 || attacker === (Math.random() < 0.5 ? 'A' : 'B')) {
                // Small turn increment logic
            }
            turn++;
        }

        const winner = hpA > hpB ? challenger : sender;
        const loser = winner === challenger ? sender : challenger;
        
        // Rewards Scaled for PvP
        const prizeMoney = 25000 + Math.floor(Math.random() * 75000);
        const prizeXP = 5000 + Math.floor(Math.random() * 5000);

        const latestWinner = db.getUser(winner);
        const latestLoser = db.getUser(loser);

        db.updateUser(winner, { 
            money: (latestWinner.money || 0) + prizeMoney,
            xp: (latestWinner.xp || 0) + prizeXP,
            hp: winner === challenger ? Math.max(1, hpA) : Math.max(1, hpB)
        });
        db.updateQuestProgress(winner, 'duel', 1);
        
        const loss = Math.floor(prizeMoney * 0.3);
        db.updateUser(loser, { 
            money: Math.max(0, (latestLoser.money || 0) - loss),
            hp: 1
        });

        const battleLog = battleHistory.slice(-6).join('\n');

        // --- BOUNTY CHECK (Phase 11) ---
        const bounties = db.getBounties();
        const bounty = bounties.find(b => b.target === loser);
        let bountyPrize = 0;
        if (bounty) {
            bountyPrize = bounty.amount;
            const currentWinnerData = db.getUser(winner);
            db.updateUser(winner, { money: (currentWinnerData.money || 0) + bountyPrize });
            db.removeBounty(loser);
        }

        const output = `⚔️ *DUEL GLORIOUS RESULTS* ⚔️\n` +
            `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
            `┃ 🏆 *WINNER:* @${winner.split('@')[0]}\n` +
            `┃ 💀 *LOSER:* @${loser.split('@')[0]}\n` +
            `┃ ⏳ *Duration:* ${turn} Rounds\n` +
            `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
            `📊 *FINAL CONDITION:*\n` +
            `👤 @${challenger.split('@')[0]}:\n${formatLife(hpA, statsA.maxHp, shA, statsA.def)}\n\n` +
            `👤 @${sender.split('@')[0]}:\n${formatLife(hpB, statsB.maxHp, shB, statsB.def)}\n\n` +
            `📜 *COMBAT HIGHLIGHTS:*\n${battleLog}\n\n` +
            `🎁 *SPOILS OF WAR*\n` +
            `╭──────────────────────────╮\n` +
            `│ 💰 *Money:* +$${prizeMoney.toLocaleString()}\n` +
            `│ 📈 *XP:* +${prizeXP.toLocaleString()}\n` +
            (bountyPrize > 0 ? `│ 📜 *BOUNTY:* +$${bountyPrize.toLocaleString()} 🎯\n` : '') +
            `│ 📉 *Penalty:* -$${loss.toLocaleString()}\n` +
            `╰──────────────────────────╯\n\n` +
            (bountyPrize > 0 ? `🎊 *SELAMAT!* Kamu berhasil mengklaim sayembara buronan @${loser.split('@')[0]}!\n\n` : '') +
            `_Hanya yang terkuat yang berhak menyandang gelar Sultan._`;

        await sock.sendMessage(from, { 
            text: output,
            mentions: [challenger, sender]
        });
    }
};
