import axios from 'axios';

/**
 * Command Instagram Stalker
 * Antigravity - Premium Design (v2 - Direct Scrape Fallback)
 */
export default {
    name: 'igstalk',
    aliases: ['stalkig'],
    description: 'Melihat informasi profil Instagram (Cost: 3 Limit)',
    execute: async (sock, sender, args, { from, msg }) => {
        const username = args[0]?.replace('@', '');
        if (!username) return sock.sendMessage(from, { text: '⚠️ Masukkan Username Instagram!\nContoh: *.igstalk instagram*' });

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        // --- METHOD 1: Direct Instagram Internal API (Paling stabil) ---
        try {
            console.log('[IGSTALK] Trying Direct Instagram API...');
            const res = await axios.get(`https://i.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                    'x-ig-app-id': '936619743392459',
                    'Accept': '*/*',
                    'Accept-Language': 'en-US,en;q=0.9',
                    'Sec-Fetch-Site': 'same-site',
                    'Sec-Fetch-Mode': 'cors',
                    'Referer': 'https://www.instagram.com/',
                    'Origin': 'https://www.instagram.com'
                },
                timeout: 15000
            });

            const user = res.data?.data?.user;
            if (user) {
                const responseText = formatProfile({
                    username: user.username,
                    full_name: user.full_name,
                    category: user.category_name || user.category_enum,
                    biography: user.biography,
                    website: user.bio_links?.[0]?.url || user.external_url,
                    followers: user.edge_followed_by?.count || 0,
                    following: user.edge_follow?.count || 0,
                    posts: user.edge_owner_to_timeline_media?.count || 0,
                    is_private: user.is_private,
                    is_verified: user.is_verified
                }, 'Instagram Direct');

                const photoUrl = user.profile_pic_url_hd || user.profile_pic_url;
                await sendResult(sock, from, msg, responseText, photoUrl);
                return;
            }
        } catch (err) {
            console.error(`[IGSTALK] Direct IG API failed:`, err.message);
        }

        // --- METHOD 2: Public page scrape via /?__a=1&__d=dis ---
        try {
            console.log('[IGSTALK] Trying IG Public Page Scrape...');
            const res = await axios.get(`https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
                    'x-ig-app-id': '936619743392459',
                    'x-requested-with': 'XMLHttpRequest',
                    'Accept': 'application/json',
                    'Referer': `https://www.instagram.com/${username}/`,
                },
                timeout: 15000
            });

            const user = res.data?.data?.user;
            if (user) {
                const responseText = formatProfile({
                    username: user.username,
                    full_name: user.full_name,
                    category: user.category_name,
                    biography: user.biography,
                    website: user.bio_links?.[0]?.url || user.external_url,
                    followers: user.edge_followed_by?.count || 0,
                    following: user.edge_follow?.count || 0,
                    posts: user.edge_owner_to_timeline_media?.count || 0,
                    is_private: user.is_private,
                    is_verified: user.is_verified
                }, 'IG Web Scrape');

                const photoUrl = user.profile_pic_url_hd || user.profile_pic_url;
                await sendResult(sock, from, msg, responseText, photoUrl);
                return;
            }
        } catch (err) {
            console.error(`[IGSTALK] IG Web Scrape failed:`, err.message);
        }

        // --- METHOD 3: Third-party API Fallbacks ---
        const thirdPartyApis = [
            { name: 'Vreden', url: `https://api.vreden.my.id/api/v1/stalker/instagram?username=${encodeURIComponent(username)}` },
            { name: 'Skizo', url: `https://skizo.tech/api/igstalk?user=${encodeURIComponent(username)}&apikey=glixerbot` },
            { name: 'Botcahx', url: `https://api.botcahx.eu.org/api/stalk/ig?username=${encodeURIComponent(username)}&apikey=glixerbot` }
        ];

        for (const api of thirdPartyApis) {
            try {
                console.log(`[IGSTALK] Trying ${api.name} API...`);
                const res = await axios.get(api.url, { timeout: 15000 });
                
                let data = null;
                if (api.name === 'Vreden' && res.data.status && res.data.result) {
                    data = res.data.result;
                } else if (api.name === 'Skizo' && res.data.username) {
                    data = res.data;
                } else if (api.name === 'Botcahx' && res.data.status && res.data.result) {
                    data = res.data.result;
                }

                if (!data) continue;

                const stats = data.statistics || { 
                    follower: data.followers || data.follower || 0, 
                    following: data.following || 0, 
                    post: data.posts || data.post || 0 
                };

                const responseText = formatProfile({
                    username: data.username,
                    full_name: data.full_name || data.fullname,
                    category: data.category,
                    biography: data.biography || data.bio,
                    website: data.bio_links?.[0]?.url || data.external_url,
                    followers: stats.follower || 0,
                    following: stats.following || 0,
                    posts: stats.post || 0,
                    is_private: data.is_private,
                    is_verified: data.is_verified
                }, api.name);

                const photoUrl = data.profile_pic_hd?.url || data.profile_pic_url || data.profile_pic || data.hd_profile_pic_url_info?.url;
                await sendResult(sock, from, msg, responseText, photoUrl);
                return;
            } catch (err) {
                console.error(`[IGSTALK] ${api.name} failed:`, err.message);
            }
        }

        // Semua metode gagal
        await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
        await sock.sendMessage(from, { text: `❌ Semua API Stalker gagal. Username *${username}* mungkin tidak valid atau sedang ada gangguan.` });
    }
};

/**
 * Format profile data ke text yang rapi
 */
function formatProfile({ username, full_name, category, biography, website, followers, following, posts, is_private, is_verified }, source) {
    let text = `╭━━━〔 📸 *INSTAGRAM STALKER* 〕━━━⬣\n┃\n`;
    text += `┃ 👤 *Username :* ${username || '-'}\n`;
    text += `┃ 📛 *Full Name :* ${full_name || '-'}\n`;
    text += `┃ 🔖 *Category  :* ${category || '-'}\n`;
    text += `┃ 📝 *Bio       :* ${biography || '-'}\n`;
    text += `┃ 🔗 *Website   :* ${website || '-'}\n`;
    text += `┃\n`;
    text += `┃ 👥 *Followers :* ${Number(followers).toLocaleString()}\n`;
    text += `┃ 👤 *Following :* ${Number(following).toLocaleString()}\n`;
    text += `┃ 🎞️ *Posts     :* ${Number(posts).toLocaleString()}\n`;
    text += `┃\n`;
    text += `┃ 🔒 *Private   :* ${is_private ? 'YES 🛡️' : 'NO 🔓'}\n`;
    text += `┃ ✅ *Verified  :* ${is_verified ? 'YES 💎' : 'NO ⚪'}\n`;
    text += `┃\n`;
    text += `╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
    text += `_Powered by Glixer Bot | Source: ${source}_`;
    return text;
}

/**
 * Kirim hasil ke WA
 */
async function sendResult(sock, from, msg, text, photoUrl) {
    if (photoUrl) {
        await sock.sendMessage(from, { 
            image: { url: photoUrl },
            caption: text 
        }, { quoted: msg });
    } else {
        await sock.sendMessage(from, { text }, { quoted: msg });
    }
    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    console.log(`✅ [IGSTALK] Success!`);
}
