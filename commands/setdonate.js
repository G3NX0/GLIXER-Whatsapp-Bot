export default {
    name: 'setdonate',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, db, isOwner }) => {
        if (!isOwner) return sock.sendMessage(from, { text: '❌ Khusus Owner!' });
        
        const amount = parseInt(args[0]);
        if (isNaN(amount)) return sock.sendMessage(from, { text: '⚠️ Masukkan jumlah uang! Contoh: *.setdonate 50000*' });

        db.updateSettings({ donation: { ...db.getSettings().donation, current: amount } });
        
        await sock.sendMessage(from, { text: `✅ Berhasil update donasi terkumpul: *Rp ${amount.toLocaleString('id-ID')}*` });
    }
};
