import fs from 'fs';
import { isOwner as checkOwner } from '../lib/utils.js';

export default {
    name: 'botupdate',
    aliases: ['updatebot'],
    execute: async (sock, sender, args, { from, pushName }) => {
        try {
            const updates = JSON.parse(fs.readFileSync('./lib/updates.json'));
            const isOwner = checkOwner(sender);

            // LOGIC: PUSH NEW UPDATE (Owner Only)
            if (isOwner && args.length > 0 && args.join(' ').includes('|')) {
                const fullText = args.join(' ');
                const [version, rawLogs] = fullText.split('|').map(s => s.trim());
                const logArray = rawLogs.split(',').map(s => s.trim());

                if (!version || logArray.length === 0) {
                    return sock.sendMessage(from, { text: `❌ Format Salah!\n\nContoh: *.updatebot 3.0.0 | Fitur Baru A, Perbaikan Bug B*` });
                }

                const now = new Date();
                const newUpdate = {
                    date: now.toISOString().split('T')[0],
                    time: now.toTimeString().split(' ')[0].slice(0, 5),
                    version: version,
                    updates: logArray
                };

                updates.unshift(newUpdate); // Tambah ke paling atas
                fs.writeFileSync('./lib/updates.json', JSON.stringify(updates, null, 4));

                return sock.sendMessage(from, { text: `✅ *BERHASIL UPDATE LOG!*\n\nVersion: *V${version}*\nLogs: ${logArray.length} items.` });
            }

            // LOGIC: VIEW UPDATE LOG
            let msg = `🆙 *ANTIGRAVITY BOT - UPDATE LOG* 🆙\n`;
            msg += `_Riwayat pembaruan sistem RPG & Core_\n\n`;

            const recentUpdates = updates.slice(0, 15);
            recentUpdates.forEach((upd) => {
                msg += `📅 *${upd.date}* | 🕒 *${upd.time}*\n`;
                msg += `🏷️ Version: *V${upd.version}*\n`;
                upd.updates.forEach(text => {
                    msg += `  ◦ ${text}\n`;
                });
                msg += `\n`;
            });

            msg += `_Catatan: Fitur baru akan otomatis dicatat di sini._`;
            await sock.sendMessage(from, { text: msg });

        } catch (err) {
            console.error("[UPDATE LOG ERROR]", err);
            await sock.sendMessage(from, { text: '❌ Gagal memproses riwayat pembaruan.' });
        }
    }
};
