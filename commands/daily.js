/**
 * .daily
 * Hadiah harian setiap 24 jam
 */
export default {
    name: 'daily',
    execute: async (sock, sender, args, { from, userData, db }) => {
        const now = Date.now();
        const cooldown = 24 * 60 * 60 * 1000; // 24 Jam
        
        if (now - userData.lastDaily < cooldown) {
            const remaining = cooldown - (now - userData.lastDaily);
            const hours = Math.floor(remaining / (60 * 60 * 1000));
            const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
            
            return sock.sendMessage(from, { 
                text: `⏳ Kamu sudah mengambil daily hari ini.\n\nAmbil lagi dalam: *${hours} jam ${minutes} menit*.` 
            });
        }

        const baseReward = Math.floor(Math.random() * 15) + 10;
        const levelBonus = (userData.level || 1) * 50;
        const reward = baseReward + levelBonus;
        const latestUser = db.getUser(sender);
        const newBalance = (latestUser.money || 0) + reward;

        db.updateUser(sender, { 
            money: newBalance, 
            lastDaily: now 
        });

        await sock.sendMessage(from, { 
            text: `🎁 *DAILY REWARD* 🎁\n\nSelamat! Kamu mendapatkan *+$${reward.toLocaleString()}*.\n📊 Base: $${baseReward} + Level Bonus: $${levelBonus.toLocaleString()}\nSaldo sekarang: *$${newBalance.toLocaleString()}*` 
        });
    }
};
