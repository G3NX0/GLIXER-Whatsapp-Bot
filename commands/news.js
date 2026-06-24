import axios from 'axios';

/**
 * Command Berita (CNN, CNBC, JPNN, Kumparan, Merdeka, Okezone, Republika, Sindonews, Tempo)
 */
export default {
    name: 'news',
    execute: async (sock, sender, args, { from, msg, command }) => {
        // Tentukan source berdasarkan command yang dipanggil atau argumen pertama
        let source = command.toLowerCase();
        if (source === 'news' || source === 'berita') {
            source = args[0]?.toLowerCase() || 'cnn';
        }
        
        // Mapping source ke path API Berita Indo
        const mapping = {
            'cnn': 'cnn-news',
            'cnbc': 'cnbc-news',
            'republika': 'republika-news',
            'tempo': 'tempo-news',
            'okezone': 'okezone-news',
            'kumparan': 'kumparan-news',
            'antara': 'antara-news/terkini',
            'suara': 'suara',
            'jpnn': 'jpnn-news',
            'merdeka': 'merdeka-news',
            'sindonews': 'sindonews-news'
        };

        const apiPath = mapping[source];
        
        if (!apiPath) {
            return sock.sendMessage(from, { 
                text: `❌ Source berita *${source}* tidak ditemukan.\n\n*Daftar Source:* \ncnn, cnbc, republika, tempo, okezone, kumparan, jpnn, merdeka, sindonews.` 
            });
        }
        
        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            const res = await axios.get(`https://berita-indo-api.vercel.app/v1/${apiPath}`);
            const results = res.data.data;

            if (!results || results.length === 0) {
                return sock.sendMessage(from, { text: `❌ Berita dari *${source.toUpperCase()}* tidak tersedia saat ini.` });
            }

            // Ambil 5 berita terbaru
            let responseText = `╭━━━〔 📰 *${source.toUpperCase()} NEWS* 〕━━━⬣\n┃\n`;
            results.forEach((item, index) => {
                if (index < 5) {
                    responseText += `┃ ${index + 1}. *${item.title}*\n`;
                    responseText += `┃ 🕒 ${new Date(item.pubDate).toLocaleTimeString('id-ID')} WIB\n`;
                    responseText += `┃ 🔗 ${item.link}\n`;
                    if (index < 4) responseText += `┃ ┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n`;
                }
            });

            // Kirim teks saja karena imageUrl tidak terdefinisi (atau bisa pakai thumb dari berita pertama)
            const thumb = results[0].image?.small || results[0].image?.large || "https://files.catbox.moe/glixer_news.jpg";

            await sock.sendMessage(from, { 
                image: { url: thumb },
                caption: responseText 
            }, { quoted: msg });

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (e) {
            console.error(`[NEWS ERROR] ${source}:`, e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal mengambil berita dari *${source.toUpperCase()}*. API mungkin sedang down.` });
        }
    }
};
