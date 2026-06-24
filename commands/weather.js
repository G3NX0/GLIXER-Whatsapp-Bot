import axios from 'axios';

/**
 * .weather [kota] - Info cuaca real-time
 * API: wttr.in (No key needed)
 */
export default {
    name: 'weather',
    aliases: ['cuaca', 'w'],
    description: 'Cek informasi cuaca terkini untuk kota tertentu',
    execute: async (sock, sender, args, { from, msg }) => {
        const city = args.join(' ');
        if (!city) return sock.sendMessage(from, { text: '⚠️ Masukkan nama kota!\nContoh: *.weather Jakarta*' });

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            const res = await axios.get(`https://wttr.in/${encodeURIComponent(city)}?format=j1`, {
                timeout: 10000,
                headers: { 'User-Agent': 'WhatsAppBot/1.0' }
            });

            const data = res.data;
            const current = data.current_condition?.[0];
            const area = data.nearest_area?.[0];

            if (!current) throw new Error('Data tidak ditemukan');

            const weatherEmoji = {
                'Sunny': '☀️', 'Clear': '🌙', 'Partly cloudy': '⛅', 
                'Cloudy': '☁️', 'Overcast': '🌥️', 'Mist': '🌫️',
                'Fog': '🌫️', 'Light rain': '🌦️', 'Rain': '🌧️',
                'Heavy rain': '⛈️', 'Thunderstorm': '⛈️', 'Snow': '🌨️',
                'Light snow': '❄️', 'Patchy rain possible': '🌦️'
            };

            const desc = current.weatherDesc?.[0]?.value || 'Unknown';
            const emoji = weatherEmoji[desc] || '🌤️';
            const areaName = area?.areaName?.[0]?.value || city;
            const country = area?.country?.[0]?.value || '';
            const region = area?.region?.[0]?.value || '';

            // Forecast hari ini
            const today = data.weather?.[0];
            const tomorrow = data.weather?.[1];

            let text = `╭━━━〔 ${emoji} *WEATHER INFO* 〕━━━⬣\n┃\n`;
            text += `┃ 📍 *Lokasi    :* ${areaName}, ${region}\n`;
            text += `┃ 🌍 *Negara    :* ${country}\n`;
            text += `┃\n`;
            text += `┃ 🌡️ *Suhu      :* ${current.temp_C}°C (${current.temp_F}°F)\n`;
            text += `┃ 🤔 *Terasa    :* ${current.FeelsLikeC}°C\n`;
            text += `┃ 🌤️ *Kondisi   :* ${desc} ${emoji}\n`;
            text += `┃ 💧 *Kelembaban:* ${current.humidity}%\n`;
            text += `┃ 💨 *Angin     :* ${current.windspeedKmph} km/h (${current.winddir16Point})\n`;
            text += `┃ 👁️ *Visibilitas:* ${current.visibility} km\n`;
            text += `┃ ☁️ *Awan      :* ${current.cloudcover}%\n`;
            text += `┃ 🌡️ *UV Index  :* ${current.uvIndex}\n`;
            text += `┃\n`;

            if (today) {
                text += `┃ 📊 *HARI INI*\n`;
                text += `┃ 🔥 Max: ${today.maxtempC}°C | 🧊 Min: ${today.mintempC}°C\n`;
                text += `┃ ☀️ Matahari: ${today.astronomy?.[0]?.sunrise} - ${today.astronomy?.[0]?.sunset}\n`;
                text += `┃\n`;
            }

            if (tomorrow) {
                text += `┃ 📅 *BESOK*\n`;
                text += `┃ 🔥 Max: ${tomorrow.maxtempC}°C | 🧊 Min: ${tomorrow.mintempC}°C\n`;
                text += `┃ 🌤️ ${tomorrow.hourly?.[4]?.weatherDesc?.[0]?.value || '-'}\n`;
                text += `┃\n`;
            }

            text += `╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            text += `_Powered by Glixer Bot | wttr.in_`;

            await sock.sendMessage(from, { text }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[WEATHER ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal mengambil data cuaca untuk *${city}*. Pastikan nama kota benar.` });
        }
    }
};
