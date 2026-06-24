import { MATH_SOAL } from '../lib/games.js';

export default {
    name: 'math',
    description: 'Kuis matematika cepat.',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) return sock.sendMessage(from, { text: 'Selesaikan dulu kuis yang sedang aktif!' }, { quoted: msg });

        const game = MATH_SOAL();
        const timeoutMs = 30000; // 30 detik

        const timeout = setTimeout(() => {
            if (activeGames.has(from)) {
                sock.sendMessage(from, { text: `⏳ *WAKTU HABIS!*\n\nJawaban yang benar adalah: *${game.jawaban}*` });
                activeGames.delete(from);
            }
        }, timeoutMs);

        activeGames.set(from, {
            jawaban: game.jawaban,
            timeout: timeout,
            type: 'math'
        });

        await sock.sendMessage(from, { 
            text: `🧮 *KUIS MATEMATIKA* 🧮\n\nBerapakah hasil dari:\n*${game.soal}*?\n\nWaktu: ${timeoutMs / 1000} detik!` 
        }, { quoted: msg });
    }
};
