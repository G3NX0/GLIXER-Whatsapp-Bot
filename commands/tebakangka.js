export default {
    name: 'tebakangka',
    description: 'Tebak angka antara 1 sampai 10.',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) return sock.sendMessage(from, { text: 'Selesaikan dulu game yang sedang aktif!' }, { quoted: msg });

        const answer = Math.floor(Math.random() * 10) + 1;
        const timeoutMs = 30000;

        const timeout = setTimeout(() => {
            if (activeGames.has(from)) {
                sock.sendMessage(from, { text: `⏳ *WAKTU HABIS!*\n\nAngka yang benar adalah: *${answer}*` });
                activeGames.delete(from);
            }
        }, timeoutMs);

        activeGames.set(from, {
            jawaban: answer.toString(),
            timeout: timeout,
            type: 'tebakangka'
        });

        await sock.sendMessage(from, { 
            text: `🔢 *TEBAK ANGKA* 🔢\n\nAku memikirkan angka antara *1 sampai 10*.\nCoba tebak!\n\nWaktu: ${timeoutMs / 1000} detik!` 
        }, { quoted: msg });
    }
};
