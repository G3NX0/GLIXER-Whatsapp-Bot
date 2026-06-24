import path from 'path';
import fs from 'fs';
import { pathToFileURL } from 'url';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
    name: 'reload',
    execute: async (sock, sender, args, { from, commands, isOwner }) => {
        if (!isOwner) return sock.sendMessage(from, { text: '❌ Hanya Owner yang bisa menggunakan perintah ini!' });

        const commandsPath = path.join(process.cwd(), 'commands');
        const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

        let success = 0;
        let failed = 0;

        for (const file of commandFiles) {
            try {
                const filePath = path.join(commandsPath, file);
                // Use a timestamp or cache bust if needed, but in ESM dynamic import(url) is usually enough
                // if we haven't imported it before. For re-importing, it's trickier in ESM.
                // However, for NEW files like restartuser.js, it will work perfectly.
                const commandModule = await import(pathToFileURL(filePath).href + '?update=' + Date.now());
                const command = commandModule.default;

                if (command && command.name) {
                    commands.set(command.name, command);
                    success++;
                }
            } catch (e) {
                console.error(`Failed to reload ${file}:`, e);
                failed++;
            }
        }

        await sock.sendMessage(from, { text: `✅ *RELOAD SUCCESS*\n\nTotal: ${commandFiles.length} files\nSuccess: ${success}\nFailed: ${failed}\n\n_Semua perintah (termasuk .restartuser) sekarang sudah aktif!_` });
    }
};
