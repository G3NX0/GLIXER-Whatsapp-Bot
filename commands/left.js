export default {
    name: 'left',
    adminOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, db, command, groupMetadata }) => {
        const group = db.getGroup(from);

        if (command === 'left') {
            if (!args[0]) return sock.sendMessage(from, { text: 'Gunakan: .left on atau .left off' });
            const status = args[0].toLowerCase() === 'on';
            db.updateGroup(from, { left: { ...group.left, status } });
            return await sock.sendMessage(from, { text: `✅ Pesan Left diatur ke: *${status ? 'ON' : 'OFF'}*` });
        }

        if (command === 'setleft') {
            if (!args[0]) return sock.sendMessage(from, { text: 'Masukkan teks perpisahan!\n\nContoh: .setleft Selamat jalan @user\n\n*Variabel:* \n@user = Nama user\n@subject = Nama Grup' });
            const text = args.join(' ');
            db.updateGroup(from, { left: { ...group.left, msg: text } });
            return await sock.sendMessage(from, { text: `✅ Pesan Left berhasil diperbarui!\n\n*Preview:* \n${text}` });
        }

        if (command === 'resetleft') {
            const defaultMsg = 'Selamat tinggal @user';
            db.updateGroup(from, { left: { ...group.left, msg: defaultMsg } });
            return await sock.sendMessage(from, { text: '✅ Pesan Left telah di-reset ke default.' });
        }

        if (command === 'lefttest') {
            const leftText = group.left.msg
                .replace('@user', `@${sender.split('@')[0]}`)
                .replace('@subject', groupMetadata.subject);
            return await sock.sendMessage(from, { text: `🔔 *TEST LEFT*\n\n${leftText}`, mentions: [sender] });
        }
    }
};
