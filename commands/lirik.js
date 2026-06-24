import axios from 'axios';

/**
 * .lirik [judul lagu / artis] - Mencari lirik lagu
 * API: LRCLIB (Free, keyless, open source database)
 */
export default {
    name: 'lirik',
    aliases: ['lyrics', 'song'],
    description: 'Mencari lirik lagu secara online berdasarkan judul atau penyanyi',
    execute: async (sock, sender, args, { from, msg }) => {
        const query = args.join(' ').trim();
        if (!query) return sock.sendMessage(from, { text: '⚠️ Masukkan judul lagu atau penyanyi!\nContoh: *.lirik Ed Sheeran Perfect*' });

        await sock.sendMessage(from, { react: { text: '🎵', key: msg.key } });

        try {
            const res = await axios.get(`https://lrclib.net/api/search?q=${encodeURIComponent(query)}`, {
                timeout: 10000
            });

            const tracks = res.data;
            if (!tracks || tracks.length === 0) {
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                return sock.sendMessage(from, { text: `❌ Lirik lagu *"${query}"* tidak ditemukan.` });
            }

            // Cari track pertama yang memiliki plainLyrics
            const track = tracks.find(t => t.plainLyrics);
            if (!track) {
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                return sock.sendMessage(from, { text: `❌ Lirik untuk lagu *"${query}"* tersedia di database tetapi tidak memiliki teks lirik lengkap.` });
            }

            let result = `╭━━━〔 🎵 *LIRIK LAGU* 〕━━━⬣\n┃\n`;
            result += `┃ 🎶 *Judul  :* ${track.trackName}\n`;
            result += `┃ 🎤 *Artis  :* ${track.artistName}\n`;
            result += `┃ 💿 *Album  :* ${track.albumName || '-'}\n`;
            result += `┃\n`;
            result += `┃ 📝 *Lirik:*\n`;
            
            // Format lirik dengan garis pinggir
            const lyricsLines = track.plainLyrics.split('\n');
            lyricsLines.forEach(line => {
                result += `┃ ${line}\n`;
            });

            result += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_Powered by Glixer Bot | LRCLIB_`;

            await sock.sendMessage(from, { text: result }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[LYRICS ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal memuat lirik lagu. Coba lagi nanti.` });
        }
    }
};
