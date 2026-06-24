import db from '../lib/db.js';

export default {
    name: 'setownergroup',
    description: 'Set current group as Owner/Testing Group',
    ownerOnly: true,
    groupOnly: true,
    async execute(sock, sender, args, { from }) {
        db.updateSettings({ ownerGroupId: from });
        
        await sock.sendMessage(from, { 
            text: `✅ *SUCCESS* ✅\n\nGrup ini telah didaftarkan sebagai *Owner/Testing Group*.\nSemua report error/bug akan dikirimkan ke sini.` 
        });
    }
};
