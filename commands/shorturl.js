import axios from 'axios';

/**
 * .shorturl [url] - Perpendek URL
 * API: TinyURL (Free, no key)
 */
export default {
    name: 'shorturl',
    aliases: ['shorten', 'shortlink'],
    description: 'Memperpendek URL yang panjang (Cost: 3 Limit)',
    execute: async (sock, sender, args, { from, msg }) => {
        const url = args[0];
        if (!url) return sock.sendMessage(from, { text: '⚠️ Masukkan URL yang ingin diperpendek!\nContoh: *.shorturl https://google.com*' });

        // Simple validation to check if it's a URL
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            return sock.sendMessage(from, { text: '❌ URL harus dimulai dengan http:// atau https://' });
        }

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            const res = await axios.get(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`, {
                timeout: 10000
            });

            if (!res.data || !res.data.startsWith('http')) {
                throw new Error('Respons API tidak valid');
            }

            const shortUrl = res.data;

            let result = `╭━━━〔 🔗 *SHORT URL* 〕━━━⬣\n┃\n`;
            result += `┃ 📥 *Original:* ${url}\n`;
            result += `┃ 📤 *Shortened:* ${shortUrl}\n`;
            result += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_Powered by Glixer Bot | TinyURL_`;

            await sock.sendMessage(from, { text: result }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[SHORTURL ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal memperpendek URL. (Error: ${e.message})` });
        }
    }
};
