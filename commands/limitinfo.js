/**
 * Command: Limit Info
 * Memberikan informasi detail mengenai sistem limit bot.
 */
export default {
    name: 'limitinfo',
    execute: async (sock, sender, args, { from, userData }) => {
        
        let text = `📊 *GLIXER BOT LIMIT SYSTEM* 📊\n\n`;
        text += `Halo *${userData.name}*!\n`;
        text += `Sisa Limit kamu: *${userData.limit || 0}*\n\n`;
        
        text += `🛡️ *Daftar Biaya Fitur (Limit):*\n`;
        text += `╭──────────────────────────╮\n`;
        text += `│ 🎨 *AI Image Gen:* 20 Limit\n`;
        text += `│ ✂️ *RemoveBG:* 20 Limit\n`;
        text += `│ 🖼️ *Sticker Meme:* 10 Limit\n`;
        text += `│ 📸 *Anti View Once:* 50 Limit\n`;
        text += `│ 🗣️ *Text to Speech:* 5 Limit\n`;
        text += `│ 🌸 *Anime Voice:* 5 Limit\n`;
        text += `│ 📥 *AIO Downloader:* 5 Limit\n`;
        text += `│ 📘 *FB Downloader:* 5 Limit\n`;
        text += `│ 🐦 *Twitter DL:* 5 Limit\n`;
        text += `│ 🧵 *Threads DL:* 5 Limit\n`;
        text += `│ 🎥 *YouTube DL:* 5 Limit\n`;
        text += `│ 🎵 *TikTok DL:* 3 Limit\n`;
        text += `│ 🖼️ *Instagram DL:* 3 Limit\n`;
        text += `│ 📌 *Pinterest:* 10 Limit\n`;
        text += `│ 🤖 *AI Chat:* 3 Limit\n`;
        text += `│ 💾 *Save Video:* 5 Limit\n`;
        text += `│ 🔄 *To Video:* 5 Limit\n`;
        text += `│ 🕵️ *All Stalker:* 3 Limit\n`;
        text += `│ 🎫 *Sticker:* 1 Limit\n`;
        text += `╰──────────────────────────╯\n\n`;
        
        text += `💡 *Cara Mendapatkan Limit:* \n`;
        text += `1. *.claim* - Dapatkan *+25 Limit* gratis (Reset setiap hari).\n`;
        text += `2. *.levelup* - Setiap naik level, kamu dapat *+10 Limit* bonus.\n`;
        text += `3. *.daily* - Bonus harian seringkali menyertakan limit tambahan.\n\n`;
        
        text += `_Sistem limit diberlakukan untuk menjaga performa server dan membatasi penyalahgunaan API pihak ketiga._`;

        await sock.sendMessage(from, { 
            text: text,
            contextInfo: {
                externalAdReply: {
                    title: "LIMIT SYSTEM INFORMATION",
                    body: "Glixer Bot Economy & Limits",
                    thumbnailUrl: "https://catbox.moe/c/glixer_limit.jpg",
                    mediaType: 1,
                    renderLargerThumbnail: true
                }
            }
        }, { quoted: null });
    }
};
