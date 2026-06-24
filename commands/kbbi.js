import axios from 'axios';

/**
 * .kbbi [kata] - Cari arti kata resmi di KBBI
 * API: Raf555 KBBI API (Free, no key)
 */
export default {
    name: 'kbbi',
    aliases: ['kamus', 'arti'],
    description: 'Mencari definisi kata baku dalam Kamus Besar Bahasa Indonesia (KBBI)',
    execute: async (sock, sender, args, { from, msg }) => {
        const query = args.join(' ').trim();
        if (!query) return sock.sendMessage(from, { text: '⚠️ Masukkan kata baku yang ingin dicari!\nContoh: *.kbbi pohon*' });

        await sock.sendMessage(from, { react: { text: '📖', key: msg.key } });

        try {
            const res = await axios.get(`https://kbbi.raf555.dev/api/v1/entry/${encodeURIComponent(query)}`, {
                timeout: 10000
            });

            const data = res.data;
            if (!data || !data.entries || data.entries.length === 0) {
                throw new Error('Kata tidak ditemukan');
            }

            let result = `╭━━━〔 📖 *KBBI DARING* 〕━━━⬣\n┃\n`;
            result += `┃ 📌 *Kata:* _${data.lemma}_\n┃\n`;
            result += `┃ 📚 *Arti / Definisi:*\n`;

            let defIndex = 1;
            for (let entryObj of data.entries) {
                if (entryObj.definitions && entryObj.definitions.length > 0) {
                    for (let def of entryObj.definitions) {
                        const wordClasses = def.labels ? def.labels.map(l => `_${l.name}_`).join(', ') : '';
                        const classText = wordClasses ? `[${wordClasses}] ` : '';
                        result += `┃ ${defIndex++}. ${classText}${def.definition}\n`;
                    }
                }
            }

            if (defIndex === 1) {
                // Jika tidak ada definisi langsung
                result += `┃ _(Tidak ada definisi langsung ditemukan, kemungkinan rujukan)_ \n`;
            }

            result += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_Powered by Glixer Bot | KBBI Kemendikbud_`;

            await sock.sendMessage(from, { text: result }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[KBBI ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Kata *"${query}"* tidak ditemukan dalam KBBI. Pastikan ejaan dan kata dasar benar.` });
        }
    }
};
