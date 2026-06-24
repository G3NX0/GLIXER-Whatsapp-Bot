export default {
    name: 'bcgc',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, msg }) => {
        const text = args.join(' ');
        if (!text && !msg.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
            return sock.sendMessage(from, { text: '❌ Masukkan teks pengumuman atau reply media yang ingin di-broadcast!' });
        }

        // Ambil semua grup yang diikuti bot
        const groups = await sock.groupFetchAllParticipating();
        const groupIds = Object.keys(groups);

        await sock.sendMessage(from, { text: `📢 *MEMULAI BROADCAST...*\nTarget: ${groupIds.length} Grup\nEstimasi waktu: ${groupIds.length * 1.5} detik.` });

        let success = 0;
        let fail = 0;

        for (let id of groupIds) {
            try {
                // Cek apakah ada pesan yang di-reply (Media/Sticker/dll)
                const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
                
                if (quoted) {
                    // Jika ada reply, kirim pesan sebagai forward/copy
                    await sock.sendMessage(id, { 
                        forward: msg,
                        caption: text || '' 
                    });
                } else {
                    // Teks biasa dengan gaya pengumuman premium
                    await sock.sendMessage(id, { 
                        text: `📢 *GLIXER BOT ANNOUNCEMENT* 📢\n\n${text}\n\n_Sent by Owner_` 
                    });
                }
                
                success++;
                // Jeda 1.5 detik agar aman dari banned
                await new Promise(resolve => setTimeout(resolve, 1500));
            } catch (e) {
                console.error(`Gagal kirim ke ${id}:`, e);
                fail++;
            }
        }

        await sock.sendMessage(from, { 
            text: `✅ *BROADCAST SELESAI* ✅\n\n🟢 Berhasil: ${success} Grup\n🔴 Gagal: ${fail} Grup` 
        });
    }
};
