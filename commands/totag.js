export default {
    name: 'totag',
    adminOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, msg }) => {
        const quoted = msg.message.extendedTextMessage?.contextInfo;
        if (!quoted) return sock.sendMessage(from, { text: 'Reply pesan yang ingin di-tag!' });

        const mentions = quoted.mentionedJid || [quoted.participant];
        const text = args.join(' ') || quoted.quotedMessage?.conversation || quoted.quotedMessage?.extendedTextMessage?.text || 'Panggilan!';

        await sock.sendMessage(from, { 
            text: text,
            mentions: mentions
        });
    }
};
