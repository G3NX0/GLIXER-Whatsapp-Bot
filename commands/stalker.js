import axios from 'axios';

/**
 * Command Game Stalker (FF, ML, PUBG, CODM)
 */
export default {
    name: 'stalker',
    aliases: ["ffcek","ff","ml","pubg","cod"],
    description: 'Cek data akun Game (Cost: 3 Limit)',
    execute: async (sock, sender, args, { from, msg, command }) => {
        let id = args[0];
        let zone = args[1]; // Khusus ML

        if (!id) return sock.sendMessage(from, { text: `⚠️ Masukkan ID Game!\nContoh: *.${command} 12345678*` });

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        let gameCode = '';
        let gameName = '';
        let endpoint = '';

        if (command.includes('ff')) {
            gameCode = 'freefire';
            gameName = 'FREE FIRE';
            endpoint = `https://api.vreden.my.id/api/v1/stalker/freefire?id=${id}`;
        } else if (command.includes('ml')) {
            if (!zone) return sock.sendMessage(from, { text: '⚠️ Masukkan Zone ID untuk ML!\nContoh: *.ml 12345678 1234*' });
            gameCode = 'mobilelegends';
            gameName = 'MOBILE LEGENDS';
            endpoint = `https://api.vreden.my.id/api/v1/stalker/mobilelegends?id_game=${id}&id_zone=${zone}`;
        } else if (command.includes('pubg')) {
            gameCode = 'pubg';
            gameName = 'PUBG MOBILE';
            endpoint = `https://api.vreden.my.id/api/v1/stalker/pubg?id=${id}`;
        } else if (command.includes('cod')) {
            gameCode = 'codm';
            gameName = 'CALL OF DUTY MOBILE';
            endpoint = `https://api.vreden.my.id/api/v1/stalker/codm?id=${id}`;
        }

        try {
            const res = await axios.get(endpoint);
            console.log(`[STALK DEBUG] ${gameName} response:`, JSON.stringify(res.data));
            
            const data = res.data.result || res.data.data || res.data;
            const nickname = data.username || data.name || data.nickname;

            if (!data || !nickname) {
                throw new Error(res.data.message || 'Data tidak ditemukan');
            }

            let responseText = `╭━━━〔 🎮 *${gameName} STALKER* 〕━━━⬣\n┃\n`;
            responseText += `┃ 👤 *Nickname :* ${data.username || data.name || data.nickname || '-'}\n`;
            responseText += `┃ 🆔 *Game ID  :* ${id}\n`;
            if (zone) responseText += `┃ 🌐 *Zone ID  :* ${zone}\n`;
            responseText += `┃\n┃ 🛠️ *STATUS    :* SUCCESS ✅\n`;
            responseText += `┃ 📅 *CHECKED   :* ${new Date().toLocaleDateString('id-ID')}\n`;
            responseText += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            responseText += `_Powered by Glixer Bot_`;

            await sock.sendMessage(from, { text: responseText }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (e) {
            console.error(`[STALK ERROR] ${gameName}:`, e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ ID *${id}* tidak ditemukan atau layanan sedang maintenance. (Error: ${e.message})` });
        }
    }
};
