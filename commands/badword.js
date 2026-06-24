export default {
    name: 'badword',
    adminOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, db, command }) => {
        const group = db.getGroup(from);
        
        if (command === 'badword') {
            if (!args[0]) return sock.sendMessage(from, { text: 'Gunakan: .badword on atau .badword off' });
            const status = args[0].toLowerCase() === 'on';
            db.updateGroup(from, { badwordStatus: status }); // status proteksi aktif/tidak
            return await sock.sendMessage(from, { text: `✅ Proteksi Badword diatur ke: *${status ? 'ON' : 'OFF'}*` });
        }

        if (command === 'addbadword') {
            if (!args[0]) return sock.sendMessage(from, { text: 'Masukkan kata yang ingin dilarang!' });
            const word = args[0].toLowerCase();
            if (group.badwords.includes(word)) return sock.sendMessage(from, { text: 'Kata tersebut sudah ada dalam daftar.' });
            
            group.badwords.push(word);
            db.updateGroup(from, { badwords: group.badwords });
            return await sock.sendMessage(from, { text: `✅ Kata *${word}* berhasil ditambahkan ke daftar hitam.` });
        }

        if (command === 'delbadword') {
            if (!args[0]) return sock.sendMessage(from, { text: 'Masukkan kata yang ingin dihapus!' });
            const word = args[0].toLowerCase();
            const index = group.badwords.indexOf(word);
            if (index === -1) return sock.sendMessage(from, { text: 'Kata tidak ditemukan dalam daftar.' });
            
            group.badwords.splice(index, 1);
            db.updateGroup(from, { badwords: group.badwords });
            return await sock.sendMessage(from, { text: `✅ Kata *${word}* berhasil dihapus dari daftar hitam.` });
        }

        if (command === 'listbadword') {
            if (group.badwords.length === 0) return sock.sendMessage(from, { text: 'Daftar badword di grup ini masih kosong.' });
            const list = group.badwords.map((v, i) => `${i + 1}. ${v}`).join('\n');
            return await sock.sendMessage(from, { text: `🚫 *DAFTAR BADWORD GRUP*\n\n${list}` });
        }
    }
};
