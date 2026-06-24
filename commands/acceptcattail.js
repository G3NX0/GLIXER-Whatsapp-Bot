export default {
    name: 'acceptcattail',
    execute: async (sock, sender, args, { from, userData, db, pushName, msg }) => {
        if (!global.cattail_challenges) return sock.sendMessage(from, { text: '❌ Tidak ada tantangan aktif untukmu.' });

        // Cari tantangan di mana pengirim adalah target
        const challengeKey = Object.keys(global.cattail_challenges).find(key => global.cattail_challenges[key].target === sender);
        
        if (!challengeKey) return sock.sendMessage(from, { text: '❌ Tidak ada tantangan Cat or Tail untukmu.' });

        const challenge = global.cattail_challenges[challengeKey];
        const now = Date.now();

        if (now - challenge.time > 60000) {
            delete global.cattail_challenges[challengeKey];
            return sock.sendMessage(from, { text: '⏰ Tantangan sudah kedaluwarsa (lebih dari 1 menit).' });
        }

        // Cek duit target (yang menerima)
        if (userData.money < challenge.bet) {
            return sock.sendMessage(from, { text: '❌ Coins kamu tidak cukup untuk menerima tantangan ini!' });
        }

        // Jalankan Game
        const result = Math.random() < 0.5 ? 'cat' : 'tail';
        const challenger = challenge.challenger;
        const target = challenge.target;
        const bet = challenge.bet;
        const challengerChoice = challenge.choice;
        const targetChoice = challengerChoice === 'cat' ? 'tail' : 'cat'; // Target otomatis pilih lawanannya

        let winner, loser;
        if (result === challengerChoice) {
            winner = challenger;
            loser = target;
        } else {
            winner = target;
            loser = challenger;
        }

        // Update Money
        const winData = db.getUser(winner);
        const loseData = db.getUser(loser);

        db.updateUser(winner, { money: winData.money + bet });
        db.updateUser(loser, { money: loseData.money - bet });

        const output = `🎰 *CAT OR TAIL PvP RESULT* 🎰\n\n` +
            `Hasil Koin: *${result === 'cat' ? '🐱 CAT' : '🐈 TAIL'}*\n\n` +
            `👤 @${challenger.split('@')[0]} (Challenger): ${challengerChoice.toUpperCase()}\n` +
            `👤 @${target.split('@')[0]} (Target): ${targetChoice.toUpperCase()}\n\n` +
            `👑 *WINNER:* @${winner.split('@')[0]}\n` +
            `💰 *Profit:* +${bet.toLocaleString()} Coins\n` +
            `💀 *Loser:* @${loser.split('@')[0]} (-${bet.toLocaleString()})`;

        await sock.sendMessage(from, { text: output, mentions: [challenger, target] });

        // Hapus tantangan
        delete global.cattail_challenges[challengeKey];
    }
};
