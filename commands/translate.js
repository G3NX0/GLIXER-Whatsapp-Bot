import axios from 'axios';

/**
 * .translate [bahasa_target] [teks] - Terjemahkan teks
 * API: MyMemory (Free, no key)
 */
export default {
    name: 'translate',
    aliases: ['tr', 'terjemah'],
    description: 'Terjemahkan teks ke bahasa lain (Cost: 3 Limit)',
    execute: async (sock, sender, args, { from, msg }) => {
        if (args.length < 2) {
            const langList = `╭━━━〔 🌐 *TRANSLATE* 〕━━━⬣
┃
┃ 📖 *Cara Pakai:*
┃ .translate [kode_bahasa] [teks]
┃
┃ 📋 *Kode Bahasa Populer:*
┃ 🇮🇩 id = Indonesia
┃ 🇺🇸 en = English
┃ 🇯🇵 ja = Japanese
┃ 🇰🇷 ko = Korean
┃ 🇨🇳 zh = Chinese
┃ 🇸🇦 ar = Arabic
┃ 🇪🇸 es = Spanish
┃ 🇫🇷 fr = French
┃ 🇩🇪 de = German
┃ 🇷🇺 ru = Russian
┃ 🇹🇭 th = Thai
┃ 🇻🇳 vi = Vietnamese
┃ 🇲🇾 ms = Malay
┃ 🇵🇹 pt = Portuguese
┃ 🇮🇹 it = Italian
┃ 🇮🇳 hi = Hindi
┃
┃ 💡 *Contoh:*
┃ .translate en Aku sedang belajar
┃ .translate ja Selamat pagi
┃
╰━━━━━━━━━━━━━━━━━━⬣`;
            return sock.sendMessage(from, { text: langList });
        }

        const targetLang = args[0].toLowerCase();
        const text = args.slice(1).join(' ');

        if (!text) return sock.sendMessage(from, { text: '⚠️ Masukkan teks yang ingin diterjemahkan!' });

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            // MyMemory API — auto-detect source language
            const res = await axios.get(`https://api.mymemory.translated.net/get`, {
                params: {
                    q: text,
                    langpair: `autodetect|${targetLang}`,
                    de: process.env.MYMEMORY_EMAIL || '', // Isi dengan email di .env untuk kuota lebih besar
                },
                timeout: 10000
            });

            const data = res.data;
            if (!data.responseData?.translatedText) throw new Error('Translation failed');

            const translated = data.responseData.translatedText;
            const detectedLang = data.responseData.match?.split('-')?.[0] || 'auto';
            const quality = data.responseData.match ? `${Math.round(parseFloat(data.responseData.match) * 100)}%` : '-';

            let result = `╭━━━〔 🌐 *TRANSLATOR* 〕━━━⬣\n┃\n`;
            result += `┃ 📝 *Original:*\n┃ ${text}\n┃\n`;
            result += `┃ 🔄 *Translated (${targetLang.toUpperCase()}):*\n┃ ${translated}\n┃\n`;
            result += `┃ 🔍 *Source Lang:* ${detectedLang.toUpperCase()}\n`;
            result += `┃ 📊 *Quality:* ${quality}\n`;
            result += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_Powered by Glixer Bot | MyMemory_`;

            await sock.sendMessage(from, { text: result }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[TRANSLATE ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: '❌ Gagal menerjemahkan. Pastikan kode bahasa benar.' });
        }
    }
};
