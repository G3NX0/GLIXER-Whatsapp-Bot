export default {
    name: 'listgroup',
    ownerOnly: true,
    execute: async (sock, sender, args, { from }) => {
        const groups = await sock.groupFetchAllParticipating();
        const list = Object.values(groups);
        
        let txt = `📋 *DAFTAR GRUP BOT*\n\n`;
        list.forEach((v, i) => {
            txt += `${i + 1}. ${v.subject}\n`;
        });
        
        await sock.sendMessage(from, { text: txt });
    }
};
