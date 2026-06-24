import axios from 'axios';

/**
 * .country [negara] - Detail informasi geografi suatu negara
 * Source: mledoze/countries static dataset (Free, no key, 100% uptime)
 */
export default {
    name: 'country',
    aliases: ['negara', 'infonegara'],
    description: 'Menampilkan informasi lengkap mengenai suatu negara',
    execute: async (sock, sender, args, { from, msg }) => {
        const query = args.join(' ').trim().toLowerCase();
        if (!query) return sock.sendMessage(from, { text: '⚠️ Masukkan nama negara!\nContoh: *.country Indonesia*' });

        await sock.sendMessage(from, { react: { text: '🌍', key: msg.key } });

        try {
            const res = await axios.get('https://raw.githubusercontent.com/mledoze/countries/master/dist/countries.json', {
                timeout: 10000
            });

            const countries = res.data;
            if (!countries || countries.length === 0) throw new Error('Gagal memuat database negara');

            // Cari negara berdasarkan nama umum, nama resmi, atau kode ISO
            const data = countries.find(c => 
                c.name?.common?.toLowerCase() === query || 
                c.name?.official?.toLowerCase() === query ||
                c.cca2?.toLowerCase() === query ||
                c.cca3?.toLowerCase() === query ||
                (c.altSpellings && c.altSpellings.some(spell => spell.toLowerCase() === query))
            );

            if (!data) {
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                return sock.sendMessage(from, { text: `❌ Negara *"${args.join(' ')}"* tidak ditemukan. Pastikan nama negara dalam bahasa Inggris.` });
            }

            // Ekstrak currency
            const currencies = data.currencies ? Object.values(data.currencies).map(c => `${c.name} (${c.symbol || ''})`).join(', ') : '-';

            // Ekstrak bahasa
            const languages = data.languages ? Object.values(data.languages).join(', ') : '-';

            // Ekstrak kode telp
            let callingCode = '-';
            if (data.idd) {
                const root = data.idd.root || '';
                const suffixes = data.idd.suffixes ? data.idd.suffixes.join(', ') : '';
                callingCode = suffixes.length > 20 ? `${root} (multiple)` : `${root}${suffixes}`;
            } else if (data.callingCodes) {
                callingCode = data.callingCodes.join(', ');
            }

            let result = `╭━━━〔 ${data.flag || '🌍'} *INFO NEGARA* 〕━━━⬣\n┃\n`;
            result += `┃ 📝 *Nama Resmi:* ${data.name?.official || '-'}\n`;
            result += `┃ 🗣️ *Nama Umum:* ${data.name?.common || '-'}\n`;
            result += `┃\n`;
            result += `┃ 📍 *Ibu Kota   :* ${data.capital ? data.capital.join(', ') : '-'}\n`;
            result += `┃ 🗺️ *Benua      :* ${data.region || '-'}\n`;
            result += `┃ 📌 *Wilayah    :* ${data.subregion || '-'}\n`;
            result += `┃ 📏 *Luas Area  :* ${data.area ? data.area.toLocaleString() : '-'} km²\n`;
            result += `┃ 💰 *Mata Uang  :* ${currencies}\n`;
            result += `┃ 🗣️ *Bahasa     :* ${languages}\n`;
            result += `┃ 📞 *Kode Telp  :* ${callingCode}\n`;
            result += `┃ 🏁 *Kode ISO   :* ${data.cca2} / ${data.cca3}\n`;
            result += `┃ 📍 *Koordinat  :* ${data.latlng ? data.latlng.join(', ') : '-'}\n`;
            result += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_Powered by Glixer Bot_`;

            await sock.sendMessage(from, { text: result }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[COUNTRY ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal memproses informasi negara. Coba lagi nanti.` });
        }
    }
};
