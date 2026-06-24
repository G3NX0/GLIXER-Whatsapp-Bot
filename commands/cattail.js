export default {
    name: 'cattail',
    execute: async (sock, sender, args, { from, userData, db, pushName, msg }) => {
        const mode = args[0]?.toLowerCase(); // 'bot' atau 'pvp'
        const bet = parseInt(args.find(a => !isNaN(a)));
        const choice = args.find(a => ['cat', 'tail'].includes(a?.toLowerCase()))?.toLowerCase();

        if (!mode || !['bot', 'pvp'].includes(mode)) {
            return sock.sendMessage(from, { text: `🎮 *CAT OR TAIL GAME* 🎮\n\nCara Bermain:\n1. *VS BOT:* .cattail bot [bet] [cat/tail]\n2. *VS PLAYER:* .cattail pvp [bet] [cat/tail] @tag\n\n_Contoh: .cattail bot 5000 cat_` });
        }

        if (!bet || bet < 100) return sock.sendMessage(from, { text: '❌ Minimal bet adalah 100 Coins!' });
        if (userData.money < bet) return sock.sendMessage(from, { text: '❌ Coins kamu tidak cukup untuk bet ini!' });
        if (!choice) return sock.sendMessage(from, { text: '❌ Pilih antara *cat* atau *tail*!' });

        if (mode === 'bot') {
            // --- MODE VS BOT ---
            const result = Math.random() < 0.5 ? 'cat' : 'tail';
            const win = choice === result;
            
            // Kurangi/Tambah uang
            if (win) {
                db.updateUser(sender, { money: userData.money + bet });
                await sock.sendMessage(from, { text: `🎰 *CAT OR TAIL (VS BOT)* 🎰\n\n💻 Bot choice: *${result === 'cat' ? '🐱 CAT' : '🐈 TAIL'}*\n👤 Your choice: *${choice === 'cat' ? '🐱 CAT' : '🐈 TAIL'}*\n\n🎉 *YOU WIN!* 🎉\n💰 Hadiah: +${bet.toLocaleString()} Coins` });
            } else {
                db.updateUser(sender, { money: userData.money - bet });
                await sock.sendMessage(from, { text: `🎰 *CAT OR TAIL (VS BOT)* 🎰\n\n💻 Bot choice: *${result === 'cat' ? '🐱 CAT' : '🐈 TAIL'}*\n👤 Your choice: *${choice === 'cat' ? '🐱 CAT' : '🐈 TAIL'}*\n\n💀 *YOU LOSE!* 💀\n📉 Kerugian: -${bet.toLocaleString()} Coins` });
            }

        } else if (mode === 'pvp') {
            // --- MODE VS PLAYER ---
            const target = msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
            if (!target) return sock.sendMessage(from, { text: '❌ Tag orang yang ingin kamu tantang!' });
            if (target === sender) return sock.sendMessage(from, { text: '❌ Tidak bisa menantang diri sendiri!' });

            const targetData = db.getUser(target);
            if (targetData.money < bet) return sock.sendMessage(from, { text: `❌ Target (@${target.split('@')[0]}) tidak punya cukup koin!`, mentions: [target] });

            // Simpan challenge ke database (global object temporary)
            if (!global.cattail_challenges) global.cattail_challenges = {};
            
            const challengeId = `${sender}_${target}`;
            global.cattail_challenges[challengeId] = {
                challenger: sender,
                target: target,
                bet: bet,
                choice: choice,
                time: Date.now()
            };

            await sock.sendMessage(from, { 
                text: `⚔️ *CAT OR TAIL PvP CHALLENGE* ⚔️\n\n👤 Challenger: @${sender.split('@')[0]}\n🎯 Target: @${target.split('@')[0]}\n💰 Bet: ${bet.toLocaleString()} Coins\n🐾 Choice: ${choice.toUpperCase()}\n\nKetik *.acceptcattail* untuk menerima tantangan! (Berlaku 1 menit)`,
                mentions: [sender, target]
            });
        }
    }
};
