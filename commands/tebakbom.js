import { TEBAK_BOM } from '../lib/games.js';

export default {
    name: 'tebakbom',
    description: 'Tebak angka mana yang ada bomnya!',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) return sock.sendMessage(from, { text: 'Selesaikan dulu game yang sedang aktif!' }, { quoted: msg });

        const bomb = TEBAK_BOM();
        const timeoutMs = 60000;

        const timeout = setTimeout(() => {
            if (activeGames.has(from)) {
                sock.sendMessage(from, { text: `⏳ *WAKTU HABIS!*\n\nBom berada di angka: *${bomb}*` });
                activeGames.delete(from);
            }
        }, timeoutMs);

        activeGames.set(from, {
            jawaban: bomb,
            timeout: timeout,
            type: 'tebakbom'
        });

        const grid = `💣 *TEBAK BOM* 💣\n\n` +
                     `Pilih angka dari *1-9*.\n` +
                     `Hati-hati, salah satu angka berisi bom!\n\n` +
                     `1️⃣ 2️⃣ 3️⃣\n` +
                     `4️⃣ 5️⃣ 6️⃣\n` +
                     `7️⃣ 8️⃣ 9️⃣\n\n` +
                     `Ketik angka pilihanmu!`;

        await sock.sendMessage(from, { text: grid }, { quoted: msg });
    }
};
