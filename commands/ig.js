import axios from 'axios';

export default {
    name: 'ig',
    description: 'Download media dari Instagram (Cost: 3 Limit)',
    execute: async (sock, sender, args, { from, msg }) => {
        const url = args[0];
        if (!url) return sock.sendMessage(from, { text: 'Masukkan link Instagram!' });

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            let res = await axios.get(`https://api.vreden.my.id/api/v1/download/instagram?url=${encodeURIComponent(url)}`);
            let results = res.data.result;

            // Fallback ke Botcahx jika Vreden gagal
            if (!res.data.status || !results) {
                console.log(`[IG] Vreden failed, trying Botcahx...`);
                const resBot = await axios.get(`https://api.botcahx.eu.org/api/dowloader/igdl?url=${url}&apikey=6e6f6465`);
                if (resBot.data.status) {
                    results = resBot.data.result;
                }
            }

            if (!results) throw new Error(res.data.message || 'Media tidak ditemukan atau akun privat.');
            
            // Extract media URLs from various possible structures
            let mediaUrls = [];
            if (results.data && Array.isArray(results.data)) {
                mediaUrls = results.data.map(i => i.url || i).filter(Boolean);
            } else if (Array.isArray(results)) {
                mediaUrls = results.map(i => i.url || i).filter(Boolean);
            } else {
                const url = results.url || (typeof results === 'string' ? results : null);
                if (url) mediaUrls.push(url);
            }

            if (mediaUrls.length === 0) throw new Error('Media tidak ditemukan atau link tidak valid.');

            let caption = `📸 *INSTAGRAM DOWNLOADER* 📸\n\n`;
            caption += `📌 *Status:* Success\n`;
            caption += `🔗 *Source:* Instagram\n\n`;
            caption += `_Berhasil mengambil media dari link yang kamu berikan._\n\n`;
            caption += `_Powered by Glixer Bot_`;

            // ✅ Reaction: Success
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

            for (let mediaUrl of mediaUrls) {
                if (typeof mediaUrl !== 'string') continue;
                
                await sock.sendMessage(from, { 
                    [mediaUrl.includes('mp4') ? 'video' : 'image']: { url: mediaUrl },
                    caption: caption
                }, { quoted: msg });
            }
        } catch (e) {
            console.error(`[IG DOWNLOAD ERROR]:`, e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal mendownload Instagram. (${e.message})` });
        }
    }
};
