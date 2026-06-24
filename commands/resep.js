import axios from 'axios';

/**
 * .resep [nama makanan] - Pencarian bahan & panduan memasak
 * API: TheMealDB (Free, keyless)
 */
export default {
    name: 'resep',
    aliases: ['recipe', 'masak'],
    description: 'Mencari resep makanan beserta bahan dan cara membuatnya',
    execute: async (sock, sender, args, { from, msg }) => {
        const query = args.join(' ').trim();
        if (!query) return sock.sendMessage(from, { text: '⚠️ Masukkan nama makanan yang dicari!\nContoh: *.resep burger*' });

        await sock.sendMessage(from, { react: { text: '🍳', key: msg.key } });

        try {
            const res = await axios.get(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`, {
                timeout: 10000
            });

            const meal = res.data.meals?.[0];
            if (!meal) {
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                return sock.sendMessage(from, { text: `❌ Resep untuk *"${query}"* tidak ditemukan. Coba cari dalam bahasa Inggris (misal: *burger*, *biryani*, *pasta*).` });
            }

            // Gabungkan bahan-bahan (strIngredient1 s/d strIngredient20) dan takaran (strMeasure1 s/d strMeasure20)
            const ingredients = [];
            for (let i = 1; i <= 20; i++) {
                const ing = meal[`strIngredient${i}`];
                const meas = meal[`strMeasure${i}`];
                if (ing && ing.trim()) {
                    ingredients.push(`- ${ing.trim()} (${meas ? meas.trim() : 'secukupnya'})`);
                }
            }

            let result = `╭━━━〔 🍳 *RESEP MASAKAN* 〕━━━⬣\n┃\n`;
            result += `┃ 📌 *Nama Hidangan:* ${meal.strMeal}\n`;
            result += `┃ 🍽️ *Kategori:* ${meal.strCategory || '-'}\n`;
            result += `┃ 🌍 *Asal Kuliner:* ${meal.strArea || '-'}\n`;
            result += `┃\n`;
            result += `┃ 📝 *Bahan-bahan:*\n`;
            result += ingredients.map(line => `┃ ${line}`).join('\n') + `\n┃\n`;
            result += `┃ 📖 *Langkah Pembuatan:*\n`;
            
            // Format instruksi per langkah
            const steps = meal.strInstructions
                ? meal.strInstructions.split('\r\n').filter(s => s.trim().length > 0)
                : [];
            
            if (steps.length > 0) {
                steps.forEach((step, idx) => {
                    result += `┃ ${idx + 1}. ${step.trim()}\n`;
                });
            } else {
                result += `┃ ${meal.strInstructions || '-'}\n`;
            }

            result += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_Powered by Glixer Bot | TheMealDB_`;

            // Kirim gambar hidangan jika ada
            if (meal.strMealThumb) {
                await sock.sendMessage(from, {
                    image: { url: meal.strMealThumb },
                    caption: result
                }, { quoted: msg });
            } else {
                await sock.sendMessage(from, { text: result }, { quoted: msg });
            }

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[RECIPE ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal mengambil resep masakan. Coba lagi nanti.` });
        }
    }
};
