export default {
    name: 'monthly',
    execute: async (sock, sender, args, { from, userData, db }) => {
        const now = Date.now();
        const oneMonth = 30 * 24 * 60 * 60 * 1000;

        if (userData.lastMonthly && now - userData.lastMonthly < oneMonth) {
            const rem = oneMonth - (now - userData.lastMonthly);
            const days = Math.floor(rem / (24 * 60 * 60 * 1000));
            const hours = Math.floor((rem % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
            return sock.sendMessage(from, { text: `📅 Kamu sudah mengambil jatah bulanan. Tunggu *${days} hari ${hours} jam* lagi.` });
        }

        const level = userData.level || 1;
        const rewardCoins = 250 + (level * 500);
        const rewardLimit = 50;
        const rewardXp = 20000 + (level * 1000);

        const latestUser = db.getUser(sender);

        db.updateUser(sender, {
            money: (latestUser.money || 0) + rewardCoins,
            limit: (latestUser.limit || 0) + rewardLimit,
            xp: (latestUser.xp || 0) + rewardXp,
            lastMonthly: now
        });

        const msg = `🎁 *MONTHLY REWARD CLAIMED* 🎁\n\n` +
            `Selamat! Kamu mendapatkan bantuan bulanan:\n` +
            `💰 Coins: *+$${rewardCoins.toLocaleString()}*\n` +
            `🎫 Limit: *+${rewardLimit}*\n` +
            `📈 XP: *+${rewardXp.toLocaleString()}*\n\n` +
            `_Reward diskalakan berdasarkan Level ${level}._`;

        await sock.sendMessage(from, { text: msg });
    }
};
