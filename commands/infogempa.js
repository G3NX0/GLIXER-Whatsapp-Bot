import axios from 'axios';

export default {
    name: 'infogempa',
    execute: async (sock, sender, args, { from, msg }) => {
        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            const res = await axios.get('https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json', {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
                }
            });
            const data = res.data.Infogempa.gempa;

            let responseText = `╭━━━〔 🚨 *INFO GEMPA BMKG* 〕━━━⬣\n┃\n`;
            responseText += `┃ 📅 *Tanggal :* ${data.Tanggal}\n`;
            responseText += `┃ 🕙 *Waktu   :* ${data.Jam}\n`;
            responseText += `┃ 📍 *Lokasi  :* ${data.Wilayah}\n`;
            responseText += `┃ 📏 *Magnitude:* ${data.Magnitude}\n`;
            responseText += `┃ 🌊 *Kedalaman:* ${data.Kedalaman}\n`;
            responseText += `┃ 🌐 *Koordinat:* ${data.Coordinates}\n`;
            responseText += `┃ ⚠️ *Potensi  :* ${data.Potensi}\n`;
            responseText += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            responseText += `_Tetap waspada dan pantau terus info resmi dari BMKG._`;

            const imageMap = `https://data.bmkg.go.id/DataMKG/TEWS/${data.Shakemap}`;

            await sock.sendMessage(from, { 
                image: { url: imageMap },
                caption: responseText 
            }, { quoted: msg });

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (e) {
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: '❌ Gagal mengambil data gempa.' });
        }
    }
};
