import axios from 'axios';

/**
 * Pinterest Scraper V2.1 - Album Mode & Fixed Reaction
 * Gambar dikirim tanpa caption agar otomatis menjadi grid/album di WhatsApp
 */
export default {
    name: 'pin',
    description: 'Cari gambar di Pinterest (Cost: 10 Limit)',
    execute: async (sock, sender, args, { from, msg }) => {
        const query = args.join(' ');
        if (!query) return sock.sendMessage(from, { text: '🔍 *Mau cari gambar apa di Pinterest?*' });

        // ⏳ Reaction: Processing
        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            const searchUrl = `https://www.bing.com/images/async?q=${encodeURIComponent(query + ' pinterest pin')}&first=0&count=35&adlt=off&mmasync=1`;
            
            const { data: html } = await axios.get(searchUrl, {
                headers: { 
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36'
                }
            });

            const regex = /https:\/\/i\.pinimg\.com\/[^\s"&']+/g;
            let foundUrls = html.match(regex) || [];

            let cleanUrls = foundUrls
                .map(url => url.replace(/&quot;/g, '').replace(/&amp;/g, '&'))
                .filter(url => url.includes('/736x/') || url.includes('/originals/'));
            
            let finalPool = [...new Set(cleanUrls)];

            if (finalPool.length === 0) {
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                return sock.sendMessage(from, { text: '❌ Tidak ditemukan hasil yang relevan.' });
            }

            // ✅ Reaction: Success (Diberikan SEBELUM mengirim output)
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

            const selectedImages = finalPool.slice(0, 5).sort(() => 0.5 - Math.random()).slice(0, 4);

            // Kirim gambar tanpa caption agar menjadi GRID/ALBUM
            for (const url of selectedImages) {
                try {
                    await sock.sendMessage(from, { 
                        image: { url }
                    }, { quoted: msg }); // Menggunakan quoted agar di-reply
                } catch (err) {
                    continue;
                }
            }

        } catch (e) {
            console.error("[PIN ERROR]", e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
        }
    }
};
