export default {
    name: 'reject',
    groupOnly: true,
    execute: async (sock, sender, args, { from, sessions }) => {
        const duelRequests = sessions.duel;
        if (!duelRequests || !duelRequests.has(sender)) {
            return sock.sendMessage(from, { text: '❌ Tidak ada tantangan duel untukmu saat ini.' });
        }

        const data = duelRequests.get(sender);
        duelRequests.delete(sender);

        await sock.sendMessage(from, { 
            text: `🚫 Duel telah ditolak. @${sender.split('@')[0]} tidak berani bertarung melawan @${data.challenger.split('@')[0]}.`,
            mentions: [sender, data.challenger]
        });
    }
};
