import { TRUTH_LIST } from '../lib/games.js';

export default {
    name: 'truth',
    description: 'Tantangan jujur untukmu.',
    execute: async (sock, sender, args, { from, msg }) => {
        const text = TRUTH_LIST[Math.floor(Math.random() * TRUTH_LIST.length)];
        await sock.sendMessage(from, { text: `🧐 *TRUTH*\n\n${text}` }, { quoted: msg });
    }
};
