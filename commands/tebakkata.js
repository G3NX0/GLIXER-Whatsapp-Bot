import { TEBAK_KATA } from '../lib/games.js';

export default {
    name: 'tebakkata',
    description: 'Game tebak kata seru!',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) return sock.sendMessage(from, { text: 'Selesaikan dulu kuis yang sedang aktif!' }, { quoted: msg });

        const game = TEBAK_KATA[Math.floor(Math.random() * TEBAK_KATA.length)];
        const timeoutMs = 60000; // 60 detik

        const timeout = setTimeout(() => {
            if (activeGames.has(from)) {
                sock.sendMessage(from, { text: `⏳ *WAKTU HABIS!*\n\nJawaban yang benar adalah: *${game.jawaban}*` });
                activeGames.delete(from);
            }
        }, timeoutMs);

        activeGames.set(from, {
            jawaban: game.jawaban,
            timeout: timeout,
            type: 'tebakkata'
        });

        const grid = `🧩 *TEBAK KATA* 🧩\n\n` +
                     `❓ *Soal:* ${game.soal}\n\n` +
                     `Waktu: ${timeoutMs / 1000} detik!\n` +
                     `_Ketik jawabanmu sekarang!_`;

        await sock.sendMessage(from, { text: grid }, { quoted: msg });
    }
};
