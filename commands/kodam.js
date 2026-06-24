import { KODAM_LIST, KODAM_DESC } from '../lib/games.js';

export default {
    name: 'kodam',
    description: 'Cek kodam yang ada di dalam dirimu.',
    execute: async (sock, sender, args, { from, pushName, msg }) => {
        const name = args.length > 0 ? args.join(' ') : pushName;
        
        // Seeded Random based on Name + Date (Consistent per day)
        const date = new Date().toLocaleDateString('en-CA');
        const seedStr = `${name.toLowerCase()}-${date}`;
        let hash = 0;
        for (let i = 0; i < seedStr.length; i++) {
            hash = ((hash << 5) - hash) + seedStr.charCodeAt(i);
            hash |= 0;
        }
        
        const kodamIdx = Math.abs(hash) % KODAM_LIST.length;
        const descIdx = Math.abs(hash * 31) % KODAM_DESC.length;
        
        const kodam = KODAM_LIST[kodamIdx];
        const desc = KODAM_DESC[descIdx];
        
        const result = `✨ *CEK KODAM ONLINE* ✨\n\n` +
                       `👤 *Nama:* ${name}\n` +
                       `🧿 *Kodam:* ${kodam}\n\n` +
                       `💬 *Analisis Khodam:* \n_"${desc}"_`;

        await sock.sendMessage(from, { text: result }, { quoted: msg });
    }
};
