import axios from 'axios';

/**
 * .kamus [kata inggris] - Mencari definisi kata Bahasa Inggris lengkap
 * API: Free Dictionary API (Free, keyless)
 */
export default {
    name: 'kamus',
    aliases: ['dict', 'dictionary'],
    description: 'Mencari definisi kata bahasa Inggris beserta sinonim, antonim, dan contoh penggunaan',
    execute: async (sock, sender, args, { from, msg }) => {
        const query = args.join(' ').trim();
        if (!query) return sock.sendMessage(from, { text: '⚠️ Masukkan kata bahasa Inggris yang ingin dicari!\nContoh: *.kamus codex*' });

        await sock.sendMessage(from, { react: { text: '📚', key: msg.key } });

        try {
            const res = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(query)}`, {
                timeout: 10000
            });

            const data = res.data?.[0];
            if (!data) {
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                return sock.sendMessage(from, { text: `❌ Kata *"${query}"* tidak ditemukan dalam kamus.` });
            }

            // Ambil arti, contoh, sinonim, antonim
            const phonetics = data.phonetics?.find(p => p.text)?.text || '';
            const definitionObj = data.meanings?.[0]?.definitions?.[0];
            const partOfSpeech = data.meanings?.[0]?.partOfSpeech || 'noun';

            const definition = definitionObj?.definition || 'Tidak ada definisi.';
            const example = definitionObj?.example || '';
            
            // Gabungkan sinonim/antonim jika ada
            const synonyms = data.meanings?.[0]?.synonyms?.slice(0, 5).join(', ') || '-';
            const antonyms = data.meanings?.[0]?.antonyms?.slice(0, 5).join(', ') || '-';

            let result = `╭━━━〔 📚 *ENGLISH DICTIONARY* 〕━━━⬣\n┃\n`;
            result += `┃ 🔤 *Kata*       : ${data.word}\n`;
            if (phonetics) {
                result += `┃ 🗣️ *Lafal*      : ${phonetics}\n`;
            }
            result += `┃ 🏷️ *Kelas Kata* : _${partOfSpeech}_\n`;
            result += `┃\n`;
            result += `┃ 📝 *Definisi:*\n`;
            result += `┃ ${definition}\n`;
            
            if (example) {
                result += `┃\n┃ 💡 *Contoh:*\n`;
                result += `┃ "${example}"\n`;
            }
            
            result += `┃\n`;
            result += `┃ 🔗 *Sinonim*    : ${synonyms}\n`;
            result += `┃ ❌ *Antonim*    : ${antonyms}\n`;
            result += `┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_Powered by Glixer Bot | Free Dictionary API_`;

            await sock.sendMessage(from, { text: result }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[DICTIONARY ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal mencari definisi kata *"${query}"*. Coba lagi.` });
        }
    }
};
