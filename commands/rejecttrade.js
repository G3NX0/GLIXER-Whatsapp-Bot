export default {
    name: 'rejecttrade',
    groupOnly: true,
    execute: async (sock, sender, args, { from }) => {
        const tradeRequests = global.tradeRequests;
        let tradeId = null;

        for (let [id, req] of tradeRequests.entries()) {
            if (req.to === sender) {
                tradeId = id;
                break;
            }
        }

        if (!tradeId) return sock.sendMessage(from, { text: 'Tidak ada tawaran trade untukmu!' });

        tradeRequests.delete(tradeId);
        await sock.sendMessage(from, { text: '❌ Tawaran trade telah ditolak.' });
    }
};
