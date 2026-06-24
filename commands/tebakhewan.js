import { TEBAK_HEWAN } from '../lib/games.js';

export default {
    name: 'tebakhewan',
    description: 'Tebak nama hewan dari ciri-cirinya.',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) return sock.sendMessage(from, { text: 'Selesaikan dulu game yang sedang aktif!' }, { quoted: msg });

        const game = TEBAK_HEWAN[Math.floor(Math.random() * TEBAK_HEWAN.length)];
        const timeoutMs = 45000;

        const timeout = setTimeout(() => {
            if (activeGames.has(from)) {
                sock.sendMessage(from, { text: `⏳ *WAKTU HABIS!*\n\nJawabannya adalah: *${game.jawaban}*` });
                activeGames.delete(from);
            }
        }, timeoutMs);

        activeGames.set(from, {
            jawaban: game.jawaban,
            timeout: timeout,
            type: 'tebakhewan'
        });

        await sock.sendMessage(from, { 
            text: `🦁 *TEBAK HEWAN* 🦁\n\n*Ciri-ciri:* ${game.soal}\n\nWaktu: ${timeoutMs / 1000} detik!` 
        }, { quoted: msg });
    }
};
