import axios from 'axios';

/**
 * .ip [IP/Domain] - Melacak informasi IP Address atau Domain
 * API: ip-api.com (free, keyless)
 */
export default {
    name: 'ip',
    aliases: ['iplookup', 'ipinfo'],
    description: 'Melacak informasi detail alamat IP atau domain website',
    execute: async (sock, sender, args, { from, msg, db }) => {
        let query = args.join(' ').trim();
        
        if (!query) {
            return sock.sendMessage(from, { 
                text: '⚠️ Masukkan IP Address atau domain yang ingin dilacak!\nContoh: *.ip 8.8.8.8* atau *.ip google.com*' 
            });
        }

        // Hapus protokol jika pengguna menyertakan http:// atau https://
        query = query.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0];

        await sock.sendMessage(from, { react: { text: '🔍', key: msg.key } });

        try {
            const res = await axios.get(`http://ip-api.com/json/${encodeURIComponent(query)}?fields=status,message,continent,country,countryCode,regionName,city,zip,lat,lon,timezone,isp,org,as,query`, {
                timeout: 8000
            });

            const data = res.data;

            if (data.status !== 'success') {
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                return sock.sendMessage(from, { 
                    text: `❌ Gagal melacak IP/Domain.\nAlasan: _${data.message || 'Alamat tidak ditemukan atau format salah.'}_` 
                });
            }

            const persona = db.getPersona(from);
            const { personaResponse } = await import('../lib/utils.js');
            const footerText = personaResponse("Data pelacakan IP berhasil diambil.", persona);

            let result = `╭━━━〔 🌐 *IP & DOMAIN LOOKUP* 〕━━━⬣\n┃\n`;
            result += `┃ 🔍 *Query:* ${data.query}\n`;
            result += `┃ 🏳️ *Negara:* ${data.country} (${data.countryCode})\n`;
            result += `┃ 📍 *Wilayah:* ${data.regionName || '-'}\n`;
            result += `┃ 🏙️ *Kota:* ${data.city || '-'}\n`;
            result += `┃ 📮 *Kode Pos:* ${data.zip || '-'}\n`;
            result += `┃ ⏰ *Timezone:* ${data.timezone}\n`;
            result += `┃ 🗺️ *Koordinat:* ${data.lat}, ${data.lon}\n`;
            result += `┃\n`;
            result += `┃ 🏢 *ISP:* ${data.isp}\n`;
            result += `┃ 💼 *Organisasi:* ${data.org || '-'}\n`;
            result += `┃ 🎛️ *ASN:* ${data.as || '-'}\n`;
            result += `┃\n`;
            result += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_${footerText}_`;

            await sock.sendMessage(from, { text: result }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[IP LOOKUP ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: '❌ Terjadi kesalahan jaringan saat melakukan lookup IP. Coba lagi nanti.' });
        }
    }
};
