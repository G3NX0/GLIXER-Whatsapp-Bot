import { DARE_LIST } from '../lib/games.js';

export default {
    name: 'dare',
    description: 'Tantangan berani untukmu.',
    execute: async (sock, sender, args, { from, msg }) => {
        const text = DARE_LIST[Math.floor(Math.random() * DARE_LIST.length)];
        await sock.sendMessage(from, { text: `🔥 *DARE*\n\n${text}` }, { quoted: msg });
    }
};
