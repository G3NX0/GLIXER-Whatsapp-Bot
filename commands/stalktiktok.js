import axios from 'axios';
import https from 'https';

// Bypass self-signed cert untuk beberapa API
const httpsAgent = new https.Agent({ rejectUnauthorized: false });

export default {
    name: 'stalktiktok',
    description: 'Cek data akun TikTok (Cost: 3 Limit)',
    execute: async (sock, sender, args, { from, msg }) => {
        const username = args[0];
        if (!username) return sock.sendMessage(from, { text: '⚠️ Masukkan username TikTok!\nContoh: *.stalktiktok sandhikagalih*' });

        // Hapus simbol @ jika ada
        const target = username.replace('@', '').trim();

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            let data = null;

            // === API 1: TikWM (Primary - Reliable) ===
            try {
                const res = await axios.get(`https://www.tikwm.com/api/user/info?unique_id=${target}`, {
                    timeout: 10000,
                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                });
                if (res.data?.code === 0 && res.data?.data?.user) {
                    const u = res.data.data.user;
                    const s = res.data.data.stats;
                    data = {
                        username: u.uniqueId,
                        name: u.nickname,
                        bio: u.signature,
                        verified: u.verified,
                        followers: s?.followerCount || 0,
                        following: s?.followingCount || 0,
                        likes: s?.heartCount || s?.heart || 0,
                        videos: s?.videoCount || 0,
                        avatarUrl: u.avatarMedium || u.avatarThumb || ''
                    };
                }
            } catch (e) {
                console.error('[TIKWM ERROR]:', e.message);
            }

            // === API 2: Vreden (Fallback 1) ===
            if (!data) {
                try {
                    const res = await axios.get(`https://api.vreden.my.id/api/v1/stalker/tiktok?username=${target}`, {
                        timeout: 10000,
                        httpsAgent
                    });
                    const d = res.data?.result || res.data?.data || res.data;
                    if (d && (d.username || d.id)) {
                        const stats = d.statistics || {};
                        data = {
                            username: d.username || target,
                            name: d.nickname || d.name || d.username || '-',
                            bio: d.biography || d.signature || d.bio || '-',
                            verified: d.verified || false,
                            followers: stats.follower || d.followers || d.followerCount || 0,
                            following: stats.following || d.following || d.followingCount || 0,
                            likes: stats.like || d.heart || d.likesCount || d.likes || 0,
                            videos: stats.post || d.video || d.videoCount || 0,
                            avatarUrl: d.avatar?.larger || d.avatar?.medium || d.avatar || d.avatar_larger || d.profilePic || ''
                        };
                    }
                } catch (e) {
                    console.error('[VREDEN ERROR]:', e.message);
                }
            }

            // === API 3: Ryzendesu (Fallback 2) ===
            if (!data) {
                try {
                    const res = await axios.get(`https://api.ryzendesu.vip/api/downloader/ttstalk?username=${target}`, {
                        timeout: 10000,
                        httpsAgent
                    });
                    const d = res.data?.data || res.data;
                    if (d && (d.username || d.unique_id || d.id)) {
                        const stats = d.stats || d.statistics || {};
                        data = {
                            username: d.unique_id || d.username || target,
                            name: d.nickname || d.name || '-',
                            bio: d.signature || d.biography || d.bio || '-',
                            verified: d.verified || false,
                            followers: stats.followerCount || d.followers || 0,
                            following: stats.followingCount || d.following || 0,
                            likes: stats.heartCount || d.heart || d.likes || 0,
                            videos: stats.videoCount || d.videos || 0,
                            avatarUrl: d.avatarMedium || d.avatarThumb || d.avatar || ''
                        };
                    }
                } catch (e) {
                    console.error('[RYZENDESU ERROR]:', e.message);
                }
            }

            if (!data) {
                throw new Error('User tidak ditemukan atau semua API sedang gangguan.');
            }

            // Format output
            const isVerified = data.verified ? 'Yes ✅' : 'No ❌';
            const fNum = (n) => Number(n || 0).toLocaleString('id-ID');

            let responseText = `╭━━━〔 📱 *TIKTOK STALKER* 〕━━━⬣\n┃\n`;
            responseText += `┃ 👤 *Name:* ${data.name}\n`;
            responseText += `┃ 🔖 *Username:* @${data.username}\n`;
            responseText += `┃ ✅ *Verified:* ${isVerified}\n`;
            responseText += `┃ 👥 *Followers:* ${fNum(data.followers)}\n`;
            responseText += `┃ 👤 *Following:* ${fNum(data.following)}\n`;
            responseText += `┃ ❤️ *Likes:* ${fNum(data.likes)}\n`;
            responseText += `┃ 🎥 *Videos:* ${fNum(data.videos)}\n`;
            responseText += `┃ 📝 *Bio:* ${data.bio || '-'}\n`;
            responseText += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            responseText += `_Powered by Glixer Bot_`;

            // Kirim dengan gambar jika avatar tersedia, jika tidak text saja
            if (data.avatarUrl) {
                await sock.sendMessage(from, { 
                    image: { url: data.avatarUrl },
                    caption: responseText 
                }, { quoted: msg });
            } else {
                await sock.sendMessage(from, { text: responseText }, { quoted: msg });
            }

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (e) {
            console.error(`[TIKTOK STALK ERROR]:`, e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { 
                text: `❌ *TikTok Stalk Gagal*\n\nUsername *@${target}* tidak ditemukan atau semua layanan API sedang tidak tersedia.\n\n_Coba lagi beberapa saat kemudian._` 
            });
        }
    }
};
