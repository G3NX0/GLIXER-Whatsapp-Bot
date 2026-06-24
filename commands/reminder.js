/**
 * .reminder [waktu] [pesan] - Mengingatkan sesuatu
 * Format waktu: 10s, 5m, 1h, dst.
 */
export default {
    name: 'reminder',
    aliases: ['remind', 'ingatkan'],
    description: 'Mengatur pengingat (Reminder)',
    execute: async (sock, sender, args, { from, msg }) => {
        const timeStr = args[0];
        const message = args.slice(1).join(' ');

        if (!timeStr || !message) {
            return sock.sendMessage(from, { 
                text: `⚠️ *FORMAT SALAH*\n\nGunakan: *.reminder [waktu] [pesan]*\nContoh: \n- *.reminder 10s minum obat*\n- *.reminder 30m rapat zoom*\n- *.reminder 2h beli susu*` 
            });
        }

        // Parse waktu (s = detik, m = menit, h = jam, d = hari)
        const timeValue = parseInt(timeStr);
        const timeUnit = timeStr.replace(/[0-9]/g, '').toLowerCase();

        if (isNaN(timeValue) || timeValue <= 0) {
            return sock.sendMessage(from, { text: '❌ Waktu harus berupa angka positif!' });
        }

        let ms = 0;
        let unitText = '';

        switch (timeUnit) {
            case 's':
            case 'detik':
                ms = timeValue * 1000;
                unitText = 'detik';
                break;
            case 'm':
            case 'menit':
                ms = timeValue * 60 * 1000;
                unitText = 'menit';
                break;
            case 'h':
            case 'jam':
                ms = timeValue * 60 * 60 * 1000;
                unitText = 'jam';
                break;
            case 'd':
            case 'hari':
                ms = timeValue * 24 * 60 * 60 * 1000;
                unitText = 'hari';
                break;
            default:
                return sock.sendMessage(from, { text: '❌ Satuan waktu tidak dikenal! Gunakan: s (detik), m (menit), h (jam), d (hari)' });
        }

        // Batasi maksimal 30 hari
        if (ms > 30 * 24 * 60 * 60 * 1000) {
            return sock.sendMessage(from, { text: '❌ Maksimal waktu pengingat adalah 30 hari!' });
        }

        await sock.sendMessage(from, { react: { text: '⏰', key: msg.key } });

        const confirmMsg = `✅ *REMINDER DIATUR*\n\n` +
            `⏰ *Mengingatkan dalam:* ${timeValue} ${unitText}\n` +
            `📝 *Pesan:* ${message}\n\n` +
            `Bot akan mengirim pesan tag saat waktunya tiba.`;

        await sock.sendMessage(from, { text: confirmMsg }, { quoted: msg });

        // Set Alarm
        setTimeout(async () => {
            const alarmMsg = `🚨 *REMINDER ALARM!* 🚨\n\n` +
                `Halo @${sender.split('@')[0]}!\n` +
                `Waktu pengingat Anda telah tiba:\n\n` +
                `📝 *Pesan:* ${message}`;

            try {
                await sock.sendMessage(from, { 
                    text: alarmMsg, 
                    mentions: [sender] 
                });
            } catch (err) {
                console.error('[REMINDER ALARM ERROR]', err.message);
            }
        }, ms);
    }
};
