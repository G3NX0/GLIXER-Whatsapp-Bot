import { FAMILY100 } from '../lib/games.js';

export default {
    name: 'family100',
    description: 'Game Family 100 - Temukan jawaban populer!',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) return sock.sendMessage(from, { text: 'Selesaikan dulu game yang sedang aktif!' }, { quoted: msg });

        const game = FAMILY100[Math.floor(Math.random() * FAMILY100.length)];
        const timeoutMs = 120000; // 2 menit

        const timeout = setTimeout(() => {
            if (activeGames.has(from)) {
                const results = game.jawaban.map((j, i) => `${i + 1}. ${j}`).join('\n');
                sock.sendMessage(from, { text: `⏳ *WAKTU HABIS!*\n\nJawaban yang benar adalah:\n${results}` });
                activeGames.delete(from);
            }
        }, timeoutMs);

        activeGames.set(from, {
            jawaban: game.jawaban, // Array of answers
            found: [],
            timeout: timeout,
            type: 'family100',
            soal: game.soal
        });

        await sock.sendMessage(from, { 
            text: `👥 *FAMILY 100* 👥\n\n*Soal:* ${game.soal}\n\nAda ${game.jawaban.length} jawaban populer.\nSebutkan satu per satu!\n\nWaktu: 2 menit.` 
        }, { quoted: msg });
    }
};
