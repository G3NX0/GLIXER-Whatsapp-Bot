import { CAK_LONTONG } from '../lib/games.js';

export default {
    name: 'caklontong',
    description: 'Teka-teki sulit ala Cak Lontong.',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) return sock.sendMessage(from, { text: 'Selesaikan dulu game yang sedang aktif!' }, { quoted: msg });

        const game = CAK_LONTONG[Math.floor(Math.random() * CAK_LONTONG.length)];
        const timeoutMs = 60000;

        const timeout = setTimeout(() => {
            if (activeGames.has(from)) {
                sock.sendMessage(from, { text: `⏳ *WAKTU HABIS!*\n\nJawaban: *${game.jawaban}*\nDeskripsi: ${game.deskripsi}` });
                activeGames.delete(from);
            }
        }, timeoutMs);

        activeGames.set(from, {
            jawaban: game.jawaban,
            timeout: timeout,
            type: 'caklontong',
            deskripsi: game.deskripsi
        });

        await sock.sendMessage(from, { 
            text: `👨‍💼 *CAK LONTONG* 👨‍💼\n\n*Soal:* ${game.soal}\n\nWaktu: ${timeoutMs / 1000} detik!` 
        }, { quoted: msg });
    }
};
