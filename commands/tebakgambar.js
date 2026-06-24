import { TEBAK_GAMBAR } from '../lib/games.js';

export default {
    name: 'tebakgambar',
    description: 'Tebak kata dari gambar yang diberikan.',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) return sock.sendMessage(from, { text: 'Selesaikan dulu kuis yang sedang aktif!' }, { quoted: msg });

        const game = TEBAK_GAMBAR[Math.floor(Math.random() * TEBAK_GAMBAR.length)];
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
            type: 'tebakgambar'
        });

        try {
            await sock.sendMessage(from, { 
                image: { url: game.soal },
                caption: `🖼️ *TEBAK GAMBAR* 🖼️\n\nSiapa yang tahu jawabannya?\n\nWaktu: ${timeoutMs / 1000} detik!` 
            }, { quoted: msg });
        } catch (e) {
            clearTimeout(timeout);
            activeGames.delete(from);
            throw e;
        }
    }
};
