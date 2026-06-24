import axios from 'axios';

/**
 * .expand [url pendek] - Mendeteksi tautan asli (unshorten)
 * Metode: Hibrida Axios Direct & Unshorten.me API fallback
 */
export default {
    name: 'expand',
    aliases: ['unshorten', 'unshort'],
    description: 'Mendeteksi tujuan asli dari tautan pendek (URL shortener)',
    execute: async (sock, sender, args, { from, msg }) => {
        let inputUrl = args[0] ? args[0].trim() : '';
        if (!inputUrl) return sock.sendMessage(from, { text: '⚠️ Masukkan tautan pendek yang ingin diperiksa!\nContoh: *.expand bit.ly/3gH1S5w*' });

        // Normalisasi URL
        if (!/^https?:\/\//i.test(inputUrl)) {
            inputUrl = 'https://' + inputUrl;
        }

        await sock.sendMessage(from, { react: { text: '🛡️', key: msg.key } });

        let resolvedUrl = '';
        let methodUsed = 'Axios Direct';

        try {
            // Langkah 1: Coba direct request dengan check redirect
            const res = await axios.get(inputUrl, {
                maxRedirects: 0,
                validateStatus: (status) => status >= 200 && status < 400,
                timeout: 8000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                }
            });

            if (res.status === 301 || res.status === 302 || res.status === 307 || res.status === 308) {
                resolvedUrl = res.headers.location;
            } else {
                resolvedUrl = inputUrl; // Bukan redirect
            }
        } catch (e) {
            // Langkah 2: Jika diblokir (Cloudflare 403, dll) atau error, gunakan unshorten.me fallback
            console.log(`[EXPAND] Axios failed (${e.message}), trying unshorten.me fallback...`);
            try {
                const fbRes = await axios.get(`https://unshorten.me/json/${encodeURIComponent(inputUrl)}`, {
                    timeout: 8000
                });
                if (fbRes.data?.success && fbRes.data?.resolved_url) {
                    resolvedUrl = fbRes.data.resolved_url;
                    methodUsed = 'Unshorten.me API';
                }
            } catch (fallbackErr) {
                console.error('[EXPAND FALLBACK ERROR]', fallbackErr.message);
            }
        }

        if (!resolvedUrl) {
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            return sock.sendMessage(from, { text: `❌ Gagal memproses unshorten untuk *${inputUrl}*. Pastikan link aktif dan valid.` });
        }

        let result = `╭━━━〔 🛡️ *LINK UNSHORTENER* 〕━━━⬣\n┃\n`;
        result += `┃ 🔗 *Tautan Awal:* ${inputUrl}\n`;
        result += `┃ ➡️ *Tujuan Asli:* ${resolvedUrl}\n`;
        result += `┃\n`;
        result += `┃ ⚙️ *Metode Deteksi:* ${methodUsed}\n`;
        result += `┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;
        result += `_Powered by Glixer Bot | Security Tool_`;

        await sock.sendMessage(from, { text: result }, { quoted: msg });
        await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    }
};
