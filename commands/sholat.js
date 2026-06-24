import axios from 'axios';

/**
 * .sholat [nama kota] - Menampilkan jadwal sholat 5 waktu di Indonesia
 * API: api.myquran.com (free, keyless, official Kemenag data)
 */
export default {
    name: 'sholat',
    aliases: ['jadwalsholat', 'prayer'],
    description: 'Menampilkan jadwal sholat harian untuk kota/kabupaten di Indonesia',
    execute: async (sock, sender, args, { from, msg, db }) => {
        let cityQuery = args.join(' ').trim();
        
        // Default ke Jakarta jika tidak ada argumen
        if (!cityQuery) {
            cityQuery = 'Jakarta';
        }

        await sock.sendMessage(from, { react: { text: '🕌', key: msg.key } });

        try {
            // 1. Cari ID Kota
            const searchRes = await axios.get(`https://api.myquran.com/v2/sholat/kota/cari/${encodeURIComponent(cityQuery)}`, {
                timeout: 8000
            });

            if (!searchRes.data?.status || !Array.isArray(searchRes.data?.data) || searchRes.data.data.length === 0) {
                await sock.sendMessage(from, { react: { text: '⚠️', key: msg.key } });
                return sock.sendMessage(from, { 
                    text: `⚠️ Kota/Kabupaten *"${cityQuery}"* tidak ditemukan.\nCoba masukkan nama kota yang lebih spesifik (misal: *bandung*, *surabaya*, *medan*).` 
                });
            }

            // Ambil kota pertama hasil pencarian
            const targetCity = searchRes.data.data[0];
            const cityId = targetCity.id;

            // 2. Dapatkan tanggal hari ini (Format: YYYY/MM/DD)
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const date = String(today.getDate()).padStart(2, '0');

            // 3. Ambil jadwal sholat berdasarkan ID Kota & Tanggal
            const scheduleRes = await axios.get(`https://api.myquran.com/v2/sholat/jadwal/${cityId}/${year}/${month}/${date}`, {
                timeout: 8000
            });

            if (!scheduleRes.data?.status || !scheduleRes.data?.data?.jadwal) {
                throw new Error('Jadwal sholat tidak valid dari API.');
            }

            const data = scheduleRes.data.data;
            const j = data.jadwal;

            const persona = db.getPersona(from);
            const { personaResponse } = await import('../lib/utils.js');
            const footerText = personaResponse("Semoga istiqomah dalam menjalankan ibadah sholat.", persona);

            let result = `╭━━━〔 🕌 *JADWAL SHOLAT* 〕━━━⬣\n┃\n`;
            result += `┃ 📍 *Lokasi:* ${data.lokasi}\n`;
            result += `┃ 🗺️ *Daerah:* ${data.daerah}\n`;
            result += `┃ 📅 *Tanggal:* ${j.tanggal}\n`;
            result += `┃\n`;
            result += `┃ 🌅 *Imsak:*   ${j.imsak}\n`;
            result += `┃ 🌅 *Subuh:*   ${j.subuh}\n`;
            result += `┃ ☀️ *Terbit:*  ${j.terbit}\n`;
            result += `┃ ☀️ *Dhuha:*   ${j.dhuha}\n`;
            result += `┃ 🌤️ *Dzuhur:*  ${j.dzuhur}\n`;
            result += `┃ 🌥️ *Ashar:*   ${j.ashar}\n`;
            result += `┃ 🌇 *Maghrib:* ${j.maghrib}\n`;
            result += `┃ 🌃 *Isya:*    ${j.isya}\n`;
            result += `┃\n`;
            result += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_${footerText}_`;

            await sock.sendMessage(from, { text: result }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[PRAYER SCHEDULE ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: '❌ Gagal mengambil jadwal sholat dari server Kemenag. Silakan coba beberapa saat lagi.' });
        }
    }
};
