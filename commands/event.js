export default {
    name: 'event',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, db }) => {
        const type = args[0]?.toLowerCase(); // 'xp', 'money', 'all', 'off'
        const multiplier = parseFloat(args[1]);

        if (!type || (type !== 'off' && isNaN(multiplier))) {
            return sock.sendMessage(from, { text: `⚠️ *Format Event Salah!* \n\nCara pakai:\n.event [xp/money/all] [multiplier]\n.event off\n\nContoh: .event all 2 (Double XP & Money)` });
        }

        if (type === 'off') {
            db.updateSettings({ event: { multiplier: 1, type: 'all', active: false } });
            return sock.sendMessage(from, { text: `🛑 *EVENT STOPPED* 🛑\n\nSemua bonus multiplier telah dimatikan.` });
        }

        db.updateSettings({ 
            event: { 
                multiplier: multiplier, 
                type: type, 
                active: true 
            } 
        });

        const msg = `🎊 *NEW GLOBAL EVENT STARTED!* 🎊\n\n` +
            `🎁 *Type:* ${type.toUpperCase()}\n` +
            `📈 *Multiplier:* ${multiplier}x\n` +
            `⏰ *Duration:* Sesuai instruksi owner\n\n` +
            `_Ayo mabar dan grinding sekarang juga!_`;

        await sock.sendMessage(from, { text: msg });
    }
};
