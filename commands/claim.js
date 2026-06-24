export default {
    name: 'claim',
    execute: async (sock, sender, args, { from, db, userData }) => {
        const cooldown = 4 * 60 * 60 * 1000; // 4 Jam
        const now = Date.now();
        const lastClaim = userData.lastClaim || 0;

        if (now - lastClaim < cooldown) {
            const remaining = cooldown - (now - lastClaim);
            const hours = Math.floor(remaining / 3600000);
            const minutes = Math.floor((remaining % 3600000) / 60000);
            const seconds = Math.floor((remaining % 60000) / 1000);
            
            let timeStr = '';
            if (hours > 0) timeStr += `${hours} jam `;
            if (minutes > 0) timeStr += `${minutes} menit `;
            timeStr += `${seconds} detik`;
            
            return sock.sendMessage(from, { text: `⏳ Kamu sudah claim sebelumnya!\n\nSilakan tunggu *${timeStr.trim()}* lagi.` });
        }

        const newLimit = (userData.limit || 0) + 25;
        db.updateUser(sender, { 
            limit: newLimit,
            lastClaim: now
        });

        await sock.sendMessage(from, { 
            text: `🎁 *CLAIM BERHASIL*\n\nKamu mendapatkan *+25 Limit*!\nTotal Limit kamu: *${newLimit}*\n\n_Claim lagi dalam 4 jam._` 
        });
    }
};
