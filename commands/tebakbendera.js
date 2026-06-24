import { TEBAK_BENDERA } from '../lib/games.js';

export default {
    name: 'tebakbendera',
    description: 'Tebak nama negara dari benderanya.',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) return sock.sendMessage(from, { text: 'Selesaikan dulu game yang sedang aktif!' }, { quoted: msg });

        const game = TEBAK_BENDERA[Math.floor(Math.random() * TEBAK_BENDERA.length)];
        const timeoutMs = 45000;

        const timeout = setTimeout(() => {
            if (activeGames.has(from)) {
                sock.sendMessage(from, { text: `⏳ *WAKTU HABIS!*\n\nNegara tersebut adalah: *${game.jawaban}*` });
                activeGames.delete(from);
            }
        }, timeoutMs);

        activeGames.set(from, {
            jawaban: game.jawaban,
            timeout: timeout,
            type: 'tebakbendera'
        });

        await sock.sendMessage(from, { 
            text: `🚩 *TEBAK BENDERA* 🚩\n\nNegara manakah ini?\n*${game.soal}*\n\nWaktu: ${timeoutMs / 1000} detik!` 
        }, { quoted: msg });
    }
};
