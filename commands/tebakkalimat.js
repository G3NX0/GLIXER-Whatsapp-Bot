import { TEBAK_KALIMAT } from '../lib/games.js';

export default {
    name: 'tebakkalimat',
    description: 'Lengkapi kalimat rumpang berikut.',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) return sock.sendMessage(from, { text: 'Selesaikan dulu game yang sedang aktif!' }, { quoted: msg });

        const game = TEBAK_KALIMAT[Math.floor(Math.random() * TEBAK_KALIMAT.length)];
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
            type: 'tebakkalimat'
        });

        await sock.sendMessage(from, { 
            text: `📝 *TEBAK KALIMAT* 📝\n\n*Lengkapi:* ${game.soal}\n\nWaktu: ${timeoutMs / 1000} detik!` 
        }, { quoted: msg });
    }
};
