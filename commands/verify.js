export default {
    name: 'verify',
    aliases: ['v', 'reg', 'daftar'],
    execute: async (sock, sender, args, { from, db, pushName }) => {
        const userData = db.getUser(sender);
        
        if (userData.registered) {
            return sock.sendMessage(from, { text: `⚠️ Kamu sudah terdaftar dengan nama: *${userData.registeredName}*` });
        }

        const name = args.join(' ');
        if (!name) return sock.sendMessage(from, { text: 'Contoh: *.v NamaKamu*' });
        if (name.length > 20) return sock.sendMessage(from, { text: '❌ Nama terlalu panjang! Maksimal 20 karakter.' });

        // Update Database
        db.updateUser(sender, {
            registered: true,
            registeredName: name,
            name: name // Sync name utama juga
        });

        // --- Apply Persona (Phase 13) ---
        const persona = db.getPersona(from);
        const { personaResponse } = await import('../lib/utils.js');
        const comment = personaResponse(`Halo ${name}! Registrasi berhasil.`, persona, 'success');

        const successMsg = `✅ *REGISTRASI BERHASIL* ✅\n\n` +
                           `${comment}\n\n` +
                           `Silakan gunakan *.menu* untuk melihat perintah yang tersedia.`;

        await sock.sendMessage(from, { text: successMsg });
    }
};
