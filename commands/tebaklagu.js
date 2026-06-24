import { TEBAK_LAGU } from '../lib/games.js';

export default {
    name: 'tebaklagu',
    description: 'Tebak judul lagu dari liriknya.',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) return sock.sendMessage(from, { text: 'Selesaikan dulu game yang sedang aktif!' }, { quoted: msg });

        const game = TEBAK_LAGU[Math.floor(Math.random() * TEBAK_LAGU.length)];
        const timeoutMs = 60000;

        const timeout = setTimeout(() => {
            if (activeGames.has(from)) {
                sock.sendMessage(from, { text: `⏳ *WAKTU HABIS!*\n\nJudul lagu: *${game.jawaban}*\nArtis: ${game.artist}` });
                activeGames.delete(from);
            }
        }, timeoutMs);

        activeGames.set(from, {
            jawaban: game.jawaban,
            timeout: timeout,
            type: 'tebaklagu'
        });

        await sock.sendMessage(from, { 
            text: `🎵 *TEBAK LAGU* 🎵\n\n*Lirik:* ${game.soal}\n\nWaktu: ${timeoutMs / 1000} detik!` 
        }, { quoted: msg });
    }
};
