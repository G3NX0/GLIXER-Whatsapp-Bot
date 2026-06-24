import axios from 'axios';

/**
 * .twitter command
 * Twitter/X Video Downloader
 * Cost: 5 Limit
 */
export default {
    name: 'twitter',
    aliases: ['x', 'tw'],
    description: 'Twitter/X Video Downloader',
    execute: async (sock, sender, args, { from, msg }) => {
        if (!args.length) {
            return sock.sendMessage(from, { text: '❌ Masukkan URL Twitter/X!\n\n*Contoh:* .twitter https://twitter.com/user/status/123' }, { quoted: msg });
        }

        const url = args[0];
        
        if (!url.includes('twitter.com') && !url.includes('x.com')) {
            return sock.sendMessage(from, { text: '❌ Link tidak valid! Pastikan link dari Twitter atau X.' }, { quoted: msg });
        }

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            const res = await axios.get(`https://api.vreden.my.id/api/v1/download/aio?url=${encodeURIComponent(url)}`);
            const data = res.data.data;
            
            if (!data) throw new Error('Data tidak ditemukan dari API');

            let mediaUrl = '';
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
                caption: `📥 *TWITTER DOWNLOADER*\n\n_Powered by Glixer Bot_` 
            }, { quoted: msg });

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (error) {
            console.error('[TWITTER ERROR]:', error.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: '❌ Gagal mengunduh media. Link mungkin private, salah, atau platform tidak didukung.' }, { quoted: msg });
        }
    }
};
