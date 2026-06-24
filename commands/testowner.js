export default {
    name: 'testowner',
    ownerOnly: true, // Otomatis dicek di index.js
    execute: async (sock, sender, args, { from }) => {
        await sock.sendMessage(from, { 
            text: `✅ *Akses Diterima!*\n\nHalo Boss, kamu terdeteksi sebagai Owner bot ini.` 
        });
    }
};
