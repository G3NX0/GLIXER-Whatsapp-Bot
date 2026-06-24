/**
 * .hidetag / .h
 * Tag semua member grup secara tersembunyi
 */
export default {
    name: 'hidetag',
    aliases: ["ht"],
    adminOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, groupMetadata }) => {
        const participants = groupMetadata.participants.map(p => p.id);
        const text = args.length > 0 ? args.join(' ') : 'Panggilan untuk semua member!';

        await sock.sendMessage(from, { 
            text: text, 
            mentions: participants 
        });
    }
};
