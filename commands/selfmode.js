export default {
    name: 'selfmode',
    aliases: ["self"],
    ownerOnly: true,
    execute: async (sock, sender, args, { from, db }) => {
        const settings = db.getSettings();
        const currentSelfMode = settings.selfMode || false;
        
        // Jika ada argumen on/off
        let target;
        if (args[0] === 'on') target = true;
        else if (args[0] === 'off') target = false;
        else target = !currentSelfMode; // Toggle jika tidak ada argumen

        db.updateSettings({ selfMode: target });

        let msg = target 
            ? "⚠️ *SELF MODE: ON* ⚠️\n\nBot sekarang dalam mode eksklusif. Hanya Owner yang dapat menggunakan perintah bot di semua chat (Grup/Pribadi)." 
            : "✅ *PUBLIC MODE: ON* ✅\n\nBot sekarang dapat digunakan oleh semua member (sesuai pengaturan grup masing-masing).";

        await sock.sendMessage(from, { text: msg });
    }
};
