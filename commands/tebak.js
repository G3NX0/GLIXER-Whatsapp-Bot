export default {
    name: 'tebak',
    description: 'Daftar semua game tebak-tebakan.',
    execute: async (sock, sender, args, { from, msg }) => {
        const menu = `❓ *GLIXER QUIZ CENTER* ❓\n\n` +
                     `Pilih jenis permainan tebak-tebakan:\n\n` +
                     `◦ *.tebakkata*\n` +
                     `◦ *.tebakgambar*\n` +
                     `◦ *.tebakhewan*\n` +
                     `◦ *.tebakbendera*\n` +
                     `◦ *.tebakkalimat*\n` +
                     `◦ *.tebaklagu*\n` +
                     `◦ *.tebakangka*\n` +
                     `◦ *.tebakbom*\n` +
                     `◦ *.caklontong*\n` +
                     `◦ *.family100*\n\n` +
                     `_Ketik command di atas untuk memulai!_`;
        
        await sock.sendMessage(from, { text: menu }, { quoted: msg });
    }
};
