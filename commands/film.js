import axios from 'axios';

/**
 * .film [judul film/serial] - Mencari informasi film/serial TV
 * API: TVMaze (Free, keyless)
 */
export default {
    name: 'film',
    aliases: ['movie', 'bioskop'],
    description: 'Mencari informasi sinopsis, genre, dan rating film atau serial TV',
    execute: async (sock, sender, args, { from, msg }) => {
        const query = args.join(' ').trim();
        if (!query) return sock.sendMessage(from, { text: '⚠️ Masukkan judul film atau serial yang dicari!\nContoh: *.film Sherlock*' });

        await sock.sendMessage(from, { react: { text: '🎬', key: msg.key } });

        try {
            const res = await axios.get(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`, {
                timeout: 10000
            });

            const show = res.data?.[0]?.show;
            if (!show) {
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                return sock.sendMessage(from, { text: `❌ Informasi film/serial *"${query}"* tidak ditemukan.` });
            }

            // Bersihkan tag HTML dari sinopsis/summary
            const cleanSummary = show.summary 
                ? show.summary.replace(/<[^>]*>/g, '').trim()
                : 'Tidak ada sinopsis untuk film/serial ini.';

            // Format tanggal tayang/premiered
            const releaseDate = show.premiered || '-';

            // Ambil rating
            const rating = show.rating?.average ? `${show.rating.average} / 10` : '-';

            // Ambil genre
            const genres = show.genres && show.genres.length > 0 ? show.genres.join(', ') : '-';

            let result = `╭━━━〔 🎬 *INFO FILM / SERIAL* 〕━━━⬣\n┃\n`;
            result += `┃ 📺 *Judul     :* ${show.name}\n`;
            result += `┃ 🗣️ *Bahasa    :* ${show.language || '-'}\n`;
            result += `┃ 🎭 *Genre     :* ${genres}\n`;
            result += `┃ 🗓️ *Rilis     :* ${releaseDate}\n`;
            result += `┃ ⏳ *Status    :* ${show.status || '-'}\n`;
            result += `┃ ⭐ *Rating    :* ${rating}\n`;
            result += `┃\n`;
            result += `┃ 📖 *Sinopsis:*\n`;
            
            // Format sinopsis per baris
            const summaryLines = cleanSummary.split('\n');
            summaryLines.forEach(line => {
                result += `┃ ${line}\n`;
            });

            result += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_Powered by Glixer Bot | TVMaze_`;

            // Cek jika ada cover image
            const imageUrl = show.image?.original || show.image?.medium;

            if (imageUrl) {
                await sock.sendMessage(from, {
                    image: { url: imageUrl },
                    caption: result
                }, { quoted: msg });
            } else {
                await sock.sendMessage(from, { text: result }, { quoted: msg });
            }

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[FILM ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal memproses informasi film. Coba lagi nanti.` });
        }
    }
};
