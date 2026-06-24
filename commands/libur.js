import axios from 'axios';

const monthsMap = {
    'januari': 1, 'februari': 2, 'maret': 3, 'april': 4, 'mei': 5, 'juni': 6,
    'juli': 7, 'agustus': 8, 'september': 9, 'oktober': 10, 'november': 11, 'desember': 12,
    'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4, 'jun': 6, 'jul': 7, 'agu': 8, 'sep': 9, 'okt': 10, 'nov': 11, 'des': 12,
    'january': 1, 'february': 2, 'march': 3, 'may': 5, 'june': 6, 'july': 7, 'august': 8, 'october': 10, 'december': 12
};

const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

/**
 * .libur [bulan] - Menampilkan hari libur nasional Indonesia
 * API: Hari Libur API (Vercel, free, keyless)
 */
export default {
    name: 'libur',
    aliases: ['harilibur', 'liburnasional'],
    description: 'Menampilkan daftar hari libur nasional Indonesia pada bulan tertentu',
    execute: async (sock, sender, args, { from, msg }) => {
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1; // 1-12

        let targetMonth = currentMonth;
        let query = args.join(' ').trim().toLowerCase();

        if (query) {
            const parsedNum = parseInt(query, 10);
            if (!isNaN(parsedNum) && parsedNum >= 1 && parsedNum <= 12) {
                targetMonth = parsedNum;
            } else if (monthsMap[query]) {
                targetMonth = monthsMap[query];
            } else {
                return sock.sendMessage(from, { text: '⚠️ Format bulan tidak valid!\nGunakan angka *1-12* atau nama bulan seperti *juni*, *oktober*.' });
            }
        }

        await sock.sendMessage(from, { react: { text: '🗓️', key: msg.key } });

        try {
            const res = await axios.get(`https://api-hari-libur.vercel.app/api?year=${currentYear}`, {
                timeout: 10000
            });

            if (res.data?.status !== 'success' || !Array.isArray(res.data?.data)) {
                throw new Error('Format data API hari libur tidak valid.');
            }

            // Filter hari libur berdasarkan bulan
            const holidays = res.data.data.filter(holiday => {
                const parts = holiday.date.split('-');
                const month = parseInt(parts[1], 10);
                return month === targetMonth;
            });

            const monthName = monthNames[targetMonth - 1];

            let result = `╭━━━〔 🗓️ *HARI LIBUR NASIONAL* 〕━━━⬣\n┃\n`;
            result += `┃ 📅 *Bulan:* ${monthName} ${currentYear}\n`;
            result += `┃\n`;

            if (holidays.length === 0) {
                result += `┃ 😴 _Tidak ada hari libur nasional di bulan ini._\n`;
            } else {
                holidays.forEach(h => {
                    const day = h.date.split('-')[2];
                    result += `┃ ◦ *${day} ${monthName}*: ${h.description}\n`;
                });
            }

            result += `┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_Gunakan *.libur [nama bulan]* untuk melihat bulan lainnya._\n`;
            result += `_Powered by Glixer Bot | API Hari Libur_`;

            await sock.sendMessage(from, { text: result }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[HOLIDAY ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: '❌ Gagal memuat data hari libur nasional. Coba lagi nanti.' });
        }
    }
};
