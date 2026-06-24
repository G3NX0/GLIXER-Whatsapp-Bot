export default {
    name: 'bounty',
    description: 'Sistem Sayembara Berhadiah koin.',
    execute: async (sock, sender, args, { from, msg, db, userData }) => {
        const action = args[0]?.toLowerCase();

        if (action === 'set') {
            const amount = parseInt(args[2] || args[1]); // Handle both .bounty set @tag 1000 and .bounty set 1000 (with reply)
            let target = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
            if (!target && msg.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
                target = msg.message.extendedTextMessage.contextInfo.participant;
            }

            if (!target || isNaN(amount) || amount < 1000) {
                return sock.sendMessage(from, { text: '⚠️ *Penggunaan Salah*\n\nKetik: *.bounty set @tag [jumlah]* atau reply pesan target.\n_Minimal bounty: Rp 1.000_' });
            }

            if (userData.money < amount) {
                return sock.sendMessage(from, { text: '❌ Koin kamu tidak cukup untuk memasang bounty ini!' });
            }

            if (target === sender) {
                return sock.sendMessage(from, { text: '❌ Kamu tidak bisa memasang bounty untuk dirimu sendiri!' });
            }

            // Kurangi koin pemasang
            db.updateUser(sender, { money: (userData.money || 0) - amount });
            
            // Tambahkan bounty
            db.addBounty(target, amount, sender);

            await sock.sendMessage(from, { 
                text: `📜 *BOUNTY ISSUED* 📜\n\n` +
                      `👤 *Target:* @${target.split('@')[0]}\n` +
                      `💰 *Tambahan Hadiah:* Rp ${amount.toLocaleString('id-ID')}\n` +
                      `📝 *Status:* Aktif\n\n` +
                      `_Siapapun yang mengalahkan @${target.split('@')[0]} dalam .duel akan mendapatkan total bounty-nya!_`,
                mentions: [target]
            }, { quoted: msg });

        } else if (action === 'list') {
            const bounties = db.getBounties();
            if (bounties.length === 0) {
                return sock.sendMessage(from, { text: '📜 Tidak ada sayembara (bounty) yang aktif saat ini.' });
            }

            let text = '📜 *DAFTAR SAYEMBARA (BOUNTY)* 📜\n\n';
            bounties.sort((a, b) => b.amount - a.amount).forEach((b, i) => {
                text += `${i + 1}. @${b.target.split('@')[0]}\n`;
                text += `   💰 Total: *Rp ${b.amount.toLocaleString('id-ID')}*\n\n`;
            });
            text += `_Kalahkan mereka dalam .duel untuk klaim hadiah!_`;

            await sock.sendMessage(from, { 
                text, 
                mentions: bounties.map(b => b.target) 
            });

        } else {
            await sock.sendMessage(from, { 
                text: `📜 *BOUNTY SYSTEM* 📜\n\n` +
                      `Gunakan fitur ini untuk memberi hadiah bagi siapa saja yang bisa mengalahkan target tertentu.\n\n` +
                      `1. *.bounty set @tag [jumlah]*\n` +
                      `2. *.bounty list*\n\n` +
                      `_Catatan: Minimal bounty Rp 1.000._`
            });
        }
    }
};
