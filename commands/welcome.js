export default {
    name: 'welcome',
    adminOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, db, command, groupMetadata }) => {
        const group = db.getGroup(from);

        if (command === 'welcome') {
            if (!args[0]) return sock.sendMessage(from, { text: 'Gunakan: .welcome on atau .welcome off' });
            const status = args[0].toLowerCase() === 'on';
            db.updateGroup(from, { welcome: { ...group.welcome, status } });
            return await sock.sendMessage(from, { text: `✅ Pesan Welcome diatur ke: *${status ? 'ON' : 'OFF'}*` });
        }

        if (command === 'setwelcome') {
            if (!args[0]) return sock.sendMessage(from, { text: 'Masukkan teks welcome!\n\nContoh: .setwelcome Selamat datang @user di @subject\n\n*Variabel:* \n@user = Mention user\n@subject = Nama Grup' });
            const text = args.join(' ');
            db.updateGroup(from, { welcome: { ...group.welcome, msg: text } });
            return await sock.sendMessage(from, { text: `✅ Pesan Welcome berhasil diperbarui!\n\n*Preview:* \n${text}` });
        }

        if (command === 'resetwelcome') {
            const defaultMsg = 'Selamat datang @user di grup @subject';
            db.updateGroup(from, { welcome: { ...group.welcome, msg: defaultMsg } });
            return await sock.sendMessage(from, { text: '✅ Pesan Welcome telah di-reset ke default.' });
        }

        if (command === 'welcometest') {
            const welcomeText = group.welcome.msg
                .replace('@user', `@${sender.split('@')[0]}`)
                .replace('@subject', groupMetadata.subject);
            return await sock.sendMessage(from, { text: `🔔 *TEST WELCOME*\n\n${welcomeText}`, mentions: [sender] });
        }
    }
};
