import axios from 'axios';

/**
 * .wiki [query] - Pencarian informasi Wikipedia
 * API: Wikipedia (Free, no key)
 */
export default {
    name: 'wiki',
    aliases: ['wikipedia', 'wikiid'],
    description: 'Mencari artikel penjelasan di Wikipedia',
    execute: async (sock, sender, args, { from, msg }) => {
        const query = args.join(' ');
        if (!query) return sock.sendMessage(from, { text: '⚠️ Masukkan hal yang ingin dicari!\nContoh: *.wiki bumi*' });

        await sock.sendMessage(from, { react: { text: '🔍', key: msg.key } });

        try {
            // Coba cari di Wikipedia bahasa Indonesia
            const res = await axios.get(`https://id.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`, {
                timeout: 10000,
                headers: { 'User-Agent': 'WhatsAppBot/1.0' }
            });

            const data = res.data;

            let result = `╭━━━〔 📖 *WIKIPEDIA* 〕━━━⬣\n┃\n`;
            result += `┃ 📌 *Judul:* ${data.title}\n`;
            if (data.description) {
                result += `┃ 🏷️ *Deskripsi:* ${data.description}\n`;
            }
            result += `┃\n┃ 📝 *Ringkasan:*\n┃ ${data.extract}\n`;
            result += `┃\n`;
            result += `┃ 🔗 *Link:* ${data.content_urls?.desktop?.page || `https://id.wikipedia.org/wiki/${encodeURIComponent(query)}`}\n`;
            result += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_Powered by Glixer Bot | Wikipedia_`;

            await sock.sendMessage(from, { text: result }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[WIKI ERROR]', e.message);
            // Coba cari di Wikipedia bahasa Inggris sebagai fallback
            try {
                const resEn = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`, {
                    timeout: 10000,
                    headers: { 'User-Agent': 'WhatsAppBot/1.0' }
                });

                const dataEn = resEn.data;

                let result = `╭━━━〔 📖 *WIKIPEDIA (EN)* 〕━━━⬣\n┃\n`;
                result += `┃ 📌 *Title:* ${dataEn.title}\n`;
                if (dataEn.description) {
                    result += `┃ 🏷️ *Description:* ${dataEn.description}\n`;
                }
                result += `┃\n┃ 📝 *Extract:*\n┃ ${dataEn.extract}\n`;
                result += `┃\n`;
                result += `┃ 🔗 *Link:* ${dataEn.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(query)}`}\n`;
                result += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
                result += `_Powered by Glixer Bot | Wikipedia EN_`;

                await sock.sendMessage(from, { text: result }, { quoted: msg });
                await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
            } catch (err) {
                console.error('[WIKI EN FALLBACK ERROR]', err.message);
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                await sock.sendMessage(from, { text: `❌ Informasi untuk *"${query}"* tidak ditemukan di Wikipedia Indonesia maupun Inggris.` });
            }
        }
    }
};
