import axios from 'axios';

export default {
    name: 'tt',
    description: 'Download video TikTok tanpa watermark (Cost: 3 Limit)',
    execute: async (sock, sender, args, { from, msg }) => {
        const url = args[0];
        if (!url) return sock.sendMessage(from, { text: 'Masukkan link TikTok!' });

        // ⏳ Reaction: Processing
        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        const apis = [
            {
                name: 'Vreden',
                fetch: async () => {
                    const res = await axios.get(`https://api.vreden.my.id/api/v1/download/tiktok?url=${encodeURIComponent(url)}`, { timeout: 15000 });
                    const data = res.data.result;
                    const video = data.data.find(v => v.type === 'nowatermark')?.url || data.data[0].url;
                    return {
                        video,
                        title: data.title || '-',
                        author: `${data.author?.nickname || '-'} (@${data.author?.fullname || '-'})`,
                        views: data.stats?.views || 0,
                        likes: data.stats?.likes || 0,
                        comments: data.stats?.comment || 0,
                        shares: data.stats?.share || 0,
                        saved: data.stats?.download || 0
                    };
                }
            },
            {
                name: 'TikWM',
                fetch: async () => {
                    const res = await axios.post('https://www.tikwm.com/api/', { url, hd: 1 }, {
                        timeout: 15000,
                        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                    });
                    if (res.data?.code !== 0) throw new Error('TikWM failed');
                    const d = res.data.data;
                    return {
                        video: d.hdplay || d.play,
                        title: d.title || '-',
                        author: `${d.author?.nickname || '-'} (@${d.author?.unique_id || '-'})`,
                        views: d.play_count || 0,
                        likes: d.digg_count || 0,
                        comments: d.comment_count || 0,
                        shares: d.share_count || 0,
                        saved: d.download_count || 0
                    };
                }
            },
            {
                name: 'Ryzendesu',
                fetch: async () => {
                    const res = await axios.get(`https://api.ryzendesu.vip/api/downloader/ttdl?url=${encodeURIComponent(url)}`, { timeout: 15000 });
                    const d = res.data?.data || res.data;
                    if (!d) throw new Error('No data');
                    return {
                        video: d.video || d.play || d.url,
                        title: d.title || '-',
                        author: d.author || '-',
                        views: d.views || 0,
                        likes: d.likes || 0,
                        comments: d.comments || 0,
                        shares: d.shares || 0,
                        saved: 0
                    };
                }
            }
        ];

        for (const api of apis) {
            try {
                console.log(`[TT] Trying ${api.name}...`);
                const data = await api.fetch();

                if (!data.video) continue;

                let caption = `🎬 *TIKTOK DOWNLOADER* 🎬\n\n`;
                caption += `📌 *Judul:* ${data.title}\n`;
                caption += `👤 *Author:* ${data.author}\n\n`;
                caption += `📊 *STATISTICS* 📊\n`;
                caption += `👀 *Views:* ${Number(data.views).toLocaleString()}\n`;
                caption += `❤️ *Likes:* ${Number(data.likes).toLocaleString()}\n`;
                caption += `💬 *Comments:* ${Number(data.comments).toLocaleString()}\n`;
                caption += `🔁 *Shares:* ${Number(data.shares).toLocaleString()}\n`;
                if (data.saved) caption += `📥 *Saved:* ${Number(data.saved).toLocaleString()}\n`;
                caption += `\n_Powered by Glixer Bot | Source: ${api.name}_`;

                await sock.sendMessage(from, { 
                    video: { url: data.video }, 
                    caption 
                }, { quoted: msg });

                await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
                return; // Success, stop trying
            } catch (e) {
                console.error(`[TT] ${api.name} failed:`, e.message);
            }
        }

        // All APIs failed
        await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
        await sock.sendMessage(from, { text: '❌ Gagal mendownload TikTok. Semua layanan sedang gangguan, coba lagi nanti.' });
    }
};
