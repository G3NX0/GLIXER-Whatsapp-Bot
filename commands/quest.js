import { getRandomDrop } from '../lib/items.js';

export default {
    name: 'quest',
    aliases: ["misi"],
    execute: async (sock, sender, args, { from, userData, db, pushName }) => {
        const today = new Date().toLocaleDateString('id-ID');

        // ... (rest of initialization) ...
        if (!userData.quests || userData.quests.date !== today) {
            const level = userData.level || 1;
            const rewardScale = 1 + (level * 0.5);
            const allTasks = [
                { type: 'hunt', name: 'Pemanasan Monster', goal: 10, current: 0, reward: Math.floor(150 * rewardScale), done: false },
                { type: 'hunt', name: 'Pemburu Monster Biasa', goal: 30, current: 0, reward: Math.floor(400 * rewardScale), done: false },
                { type: 'hunt', name: 'Pemusnah Massal', goal: 50, current: 0, reward: Math.floor(800 * rewardScale), done: false },
                { type: 'hunt', name: 'Legenda Berburu', goal: 100, current: 0, reward: Math.floor(2000 * rewardScale), done: false },
                { type: 'miniboss', name: 'Penantang Maut', goal: 1, current: 0, reward: Math.floor(500 * rewardScale), done: false },
                { type: 'miniboss', name: 'Pembunuh Raksasa', goal: 3, current: 0, reward: Math.floor(1800 * rewardScale), done: false },
                { type: 'miniboss', name: 'Raja Penakluk', goal: 5, current: 0, reward: Math.floor(4000 * rewardScale), done: false },
                { type: 'gacha', name: 'Pencari Keberuntungan', goal: 2, current: 0, reward: Math.floor(250 * rewardScale), done: false },
                { type: 'gacha', name: 'Pecandu Gacha', goal: 5, current: 0, reward: Math.floor(700 * rewardScale), done: false },
                { type: 'duel', name: 'Latihan Tanding', goal: 1, current: 0, reward: Math.floor(400 * rewardScale), done: false },
                { type: 'duel', name: 'Gladiator Arena', goal: 3, current: 0, reward: Math.floor(1500 * rewardScale), done: false },
                { type: 'duel', name: 'Dewa Perang', goal: 5, current: 0, reward: Math.floor(4500 * rewardScale), done: false },
                { type: 'dungeon', name: 'Penjelajah Pemula', goal: 1, current: 0, reward: Math.floor(600 * rewardScale), done: false },
                { type: 'dungeon', name: 'Penyelam Kegelapan', goal: 3, current: 0, reward: Math.floor(2000 * rewardScale), done: false },
                { type: 'dungeon', name: 'Dungeon Master', goal: 5, current: 0, reward: Math.floor(5000 * rewardScale), done: false },
                { type: 'heal', name: 'Perawatan Medis', goal: 2, current: 0, reward: Math.floor(150 * rewardScale), done: false },
                { type: 'heal', name: 'Dokter Darurat', goal: 5, current: 0, reward: Math.floor(500 * rewardScale), done: false },
                { type: 'enhance', name: 'Pandai Besi', goal: 1, current: 0, reward: Math.floor(800 * rewardScale), done: false },
                { type: 'enhance', name: 'Master Forger', goal: 3, current: 0, reward: Math.floor(3000 * rewardScale), done: false },
                { type: 'buy', name: 'Pelanggan Setia', goal: 1, current: 0, reward: Math.floor(200 * rewardScale), done: false },
                { type: 'buy', name: 'Tukang Belanja', goal: 5, current: 0, reward: Math.floor(1000 * rewardScale), done: false },
                { type: 'sell', name: 'Cuci Gudang', goal: 3, current: 0, reward: Math.floor(300 * rewardScale), done: false },
                { type: 'sell', name: 'Pedagang Kaya', goal: 10, current: 0, reward: Math.floor(1200 * rewardScale), done: false },
                { type: 'craft', name: 'Perakit Pemula', goal: 1, current: 0, reward: Math.floor(600 * rewardScale), done: false },
                { type: 'craft', name: 'Ahli Kerajinan', goal: 3, current: 0, reward: Math.floor(2500 * rewardScale), done: false }
            ];

            const shuffled = allTasks.sort(() => 0.5 - Math.random()).slice(0, 5);
            userData.quests = { date: today, tasks: shuffled };
            db.updateUser(sender, { quests: userData.quests });
        }

        const sub = args[0]?.toLowerCase();
        if (sub === 'claim') {
            const index = parseInt(args[1]) - 1;
            const task = userData.quests.tasks[index];

            if (!task) return sock.sendMessage(from, { text: '❌ Pilih nomor misi yang valid (1-5)!' });
            if (task.done) return sock.sendMessage(from, { text: '✅ Hadiah misi ini sudah kamu ambil!' });
            if (task.current < task.goal) return sock.sendMessage(from, { text: `❌ Misi belum selesai! (${task.current}/${task.goal})` });

            // Bonus Item & XP
            const rewardXP = task.reward / 2;
            let bonusItem = null;
            if (Math.random() < 0.18) bonusItem = getRandomDrop('ULTRA_RARE'); // 18% (Reduced 40%)

            const inv = userData.inventory || [];
            if (bonusItem) {
                const idx = inv.findIndex(i => i.id === bonusItem.id);
                if (idx !== -1) inv[idx].count = (parseInt(inv[idx].count) || 1) + 1;
                else inv.push({ id: bonusItem.id, name: bonusItem.name, count: 1 });
            }

            task.done = true;
            
            // RE-FETCH LATEST DATA to prevent balance leaks
            const latestUser = db.getUser(sender);
            const newMoney = (latestUser.money || 0) + task.reward;
            const newXP = (latestUser.xp || 0) + rewardXP;

            db.updateUser(sender, { 
                money: newMoney,
                xp: newXP,
                inventory: inv,
                quests: userData.quests 
            });

            let claimMsg = `🎉 *QUEST COMPLETED!* 🎉\n\n` +
                          `Kamu menyelesaikan misi *${task.name}*!\n` +
                          `💰 +${task.reward.toLocaleString()} Coins\n` +
                          `📈 +${rewardXP.toLocaleString()} XP`;
            
            if (bonusItem) claimMsg += `\n🎁 *Bonus Item:* ${bonusItem.name}`;

            return sock.sendMessage(from, { text: claimMsg });
        }

        // Tampilkan Daftar Quest
        let msg = `📜 *DAILY QUESTS: ${pushName}* 📜\n`;
        msg += `_Tanggal: ${today}_\n\n`;

        userData.quests.tasks.forEach((task, i) => {
            const status = task.done ? '✅ DONE' : (task.current >= task.goal ? '🎁 READY TO CLAIM' : `⏳ PROGRESS: ${task.current}/${task.goal}`);
            msg += `${i + 1}. *${task.name}*\n`;
            msg += `   📊 Status: ${status}\n`;
            msg += `   💰 Reward: ${task.reward.toLocaleString()} Coins\n\n`;
        });

        msg += `_Ketik *.quest claim [nomor]* untuk ambil hadiah._`;

        await sock.sendMessage(from, { text: msg });
    }
};
