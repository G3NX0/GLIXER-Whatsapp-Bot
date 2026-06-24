export default {
    name: 'snakes',
    description: 'Balapan ular tangga melawan Bot.',
    execute: async (sock, sender, args, { from, msg, pushName }) => {
        let pPos = 0;
        let bPos = 0;
        let logs = [`🏁 *GAME START!* @${sender.split('@')[0]} vs Bot`];

        for (let i = 0; i < 5; i++) { // 5 ronde
            const pDice = Math.floor(Math.random() * 6) + 1;
            const bDice = Math.floor(Math.random() * 6) + 1;
            
            pPos += pDice;
            bPos += bDice;

            // Simple Snakes & Ladders
            if (pPos === 10) pPos = 25; // Ladder
            if (pPos === 30) pPos = 5;  // Snake
            if (bPos === 10) bPos = 25;
            if (bPos === 30) bPos = 5;

            logs.push(`🎲 *Ronde ${i+1}:* You [${pDice}] | Bot [${bDice}]`);
        }

        const winner = pPos > bPos ? pushName : 'Bot';
        const result = `🐍 *ULAR TANGGA* 🐍\n\n` +
                       logs.join('\n') +
                       `\n\n🏁 *FINAL SCORE:*` +
                       `\n👤 *${pushName}:* ${pPos}` +
                       `\n🤖 *Bot:* ${bPos}` +
                       `\n\n🏆 *PEMENANG:* ${winner}`;

        await sock.sendMessage(from, { text: result, mentions: [sender] }, { quoted: msg });
    }
};
