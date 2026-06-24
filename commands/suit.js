export default {
    name: 'suit',
    description: 'Bermain suit (Gunting Batu Kertas) melawan bot atau teman.',
    execute: async (sock, sender, args, { from, msg, pushName }) => {
        const choice = args[0]?.toLowerCase();
        const valid = ['gunting', 'batu', 'kertas'];

        if (!choice || !valid.includes(choice)) {
            return sock.sendMessage(from, { text: 'Pilih salah satu: *gunting, batu, kertas*\nContoh: *.suit batu*' }, { quoted: msg });
        }

        const botChoice = valid[Math.floor(Math.random() * valid.length)];
        let result = '';

        if (choice === botChoice) {
            result = `🤝 *SERI!*\n\nKamu: ${choice}\nBot: ${botChoice}`;
        } else if (
            (choice === 'batu' && botChoice === 'gunting') ||
            (choice === 'gunting' && botChoice === 'kertas') ||
            (choice === 'kertas' && botChoice === 'batu')
        ) {
            result = `🎉 *KAMU MENANG!*\n\nKamu: ${choice}\nBot: ${botChoice}`;
        } else {
            result = `❌ *KAMU KALAH!*\n\nKamu: ${choice}\nBot: ${botChoice}`;
        }

        await sock.sendMessage(from, { text: result }, { quoted: msg });
    }
};
