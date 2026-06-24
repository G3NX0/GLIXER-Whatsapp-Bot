import axios from 'axios';

/**
 * Command Primbon (Arti Mimpi & Arti Nama)
 */
export default {
    name: 'artimimpi',
    execute: async (sock, sender, args, { from, msg, command }) => {
        const query = args.join(' ');
        if (!query) return sock.sendMessage(from, { text: `⚠️ Masukkan ${command === 'artimimpi' ? 'mimpi' : 'nama'} yang ingin dicari!\nContoh: *.${command} ${command === 'artimimpi' ? 'ular' : 'azzam'}*` });

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            const endpoint = command === 'artimimpi' 
                 ? `https://api.vreden.my.id/api/v1/primbon/artimimpi?query=${query}`
                 : `https://api.vreden.my.id/api/v1/primbon/artinama?query=${query}`;

            const res = await axios.get(endpoint);
            if (!res.data || res.data.status !== 200) throw new Error('Data tidak ditemukan');
            const data = res.data.result;

            if (!data) throw new Error('Data tidak ditemukan');

            let responseText = `╭━━━〔 🔮 *PRIMBON: ${command.toUpperCase()}* 〕━━━⬣\n┃\n`;
            responseText += `┃ 🔍 *Pencarian :* _${query}_\n`;
            responseText += `┃\n┃ 📝 *Hasil :*\n┃ ${data.replace(/\n/g, '\n┃ ')}\n`;
            responseText += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            responseText += `_Percaya tidak percaya, itu kembali ke diri masing-masing._`;

            await sock.sendMessage(from, { text: responseText }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (e) {
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Arti *${query}* tidak ditemukan di database primbon.` });
        }
    }
};
