import axios from 'axios';

/**
 * .aio command
 * All-in-One Downloader (TikTok, IG, Twitter, FB, Threads, etc)
 * Cost: 5 Limit
 */
export default {
    name: 'aio',
    description: 'All-in-One Video Downloader (FB, IG, TT, X/Twitter, Threads)',
    execute: async (sock, sender, args, { from, msg }) => {
        if (!args.length) {
            return sock.sendMessage(from, { text: '❌ Masukkan URL video!\n\n*Contoh:* .aio https://www.instagram.com/reel/xyz' }, { quoted: msg });
        }

        const url = args[0];
        
        // Basic URL validation
        if (!url.startsWith('http')) {
            return sock.sendMessage(from, { text: '❌ Link tidak valid! Pastikan link diawali dengan http/https.' }, { quoted: msg });
        }

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            // Menggunakan API AIO Vreden yang cukup stabil
            const res = await axios.get(`https://api.vreden.my.id/api/v1/download/aio?url=${encodeURIComponent(url)}`);
            
            // API Vreden AIO biasanya mengembalikan direct URL di res.data.data.url atau sejenisnya
            // Struktur response bisa bervariasi, kita coba handle secara dinamis
            const data = res.data.data;
            
            if (!data) {
                throw new Error('Data tidak ditemukan dari API');
            }

            let mediaUrl = '';
            
            // Cek berbagai kemungkinan bentuk response
            if (typeof data === 'string') {
                mediaUrl = data;
            } else if (data.url) {
                mediaUrl = data.url;
            } else if (Array.isArray(data) && data.length > 0) {
                mediaUrl = data[0].url || data[0];
            } else if (data.media) {
                mediaUrl = data.media;
            }

            if (!mediaUrl || typeof mediaUrl !== 'string') {
                throw new Error('Format URL media tidak dikenali');
            }

            await sock.sendMessage(from, { 
                video: { url: mediaUrl }, 
                caption: `📥 *AIO DOWNLOADER*\n\nBerhasil mengunduh media dari link yang diberikan.\n\n_Powered by Glixer Bot_` 
            }, { quoted: msg });

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (error) {
            console.error('[AIO ERROR]:', error.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: '❌ Gagal mengunduh media. Link mungkin private, salah, atau platform tidak didukung.' }, { quoted: msg });
        }
    }
};
