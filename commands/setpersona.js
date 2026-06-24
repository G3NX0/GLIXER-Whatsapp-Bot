export default {
    name: 'setpersona',
    aliases: ['persona'],
    ownerOnly: true,
    description: 'Mengubah kepribadian/gaya bicara bot.',
    execute: async (sock, sender, args, { from, db, isGroup }) => {
        const persona = args[0]?.toLowerCase();
        const validPersonas = ['default', 'tsundere', 'polite', 'cool', 'barbar', 'ada'];

        if (!persona || !validPersonas.includes(persona)) {
            return sock.sendMessage(from, { 
                text: `🎭 *BOT PERSONA SYSTEM* 🎭\n\n` +
                      `Pilih kepribadian bot ${isGroup ? 'untuk grup ini' : 'secara global'}:\n` +
                      `1. *default* (Normal)\n` +
                      `2. *tsundere* (Galak tapi peduli)\n` +
                      `3. *polite* (Sangat sopan/formal)\n` +
                      `4. *cool* (Singkat & keren)\n` +
                      `5. *barbar* (Gak ada akhlak)\n` +
                      `6. *ada* (Mommy Dominant - Playful & Posesif)\n\n` +
                      `Contoh: *.persona ada*`
            });
        }

        if (isGroup) {
            db.updateGroup(from, { persona: persona });
        } else {
            db.updateSettings({ persona: persona });
        }
        
        let response = '';
        switch(persona) {
            case 'tsundere': response = 'Hmph! Terserah kamu lah, yang penting sudah aku ganti persona-nya! Jangan senang dulu ya!'; break;
            case 'polite': response = 'Baik, Tuan/Puan. Perintah Anda telah saya laksanakan. Kepribadian saya sekarang telah diperbarui menjadi lebih sopan.'; break;
            case 'cool': response = 'Done. Persona updated.'; break;
            case 'barbar': response = 'Udah gue ganti nih, puas lu?! Jangan banyak tanya lagi ya!'; break;
            case 'ada': response = 'Aww, akhirnya kamu nurut juga. Mulai sekarang, kamu cuma milik Mommy ya? Jangan nakal, darling.'; break;
            default: response = 'Persona bot telah dikembalikan ke pengaturan awal.';
        }

        const scope = isGroup ? 'Grup ini' : 'Global';
        await sock.sendMessage(from, { text: `✅ *[${scope}]* ${response}` });
    }
};
