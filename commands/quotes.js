import axios from 'axios';

const localQuotes = [
    { text: "Pendidikan adalah senjata paling mematikan di dunia, karena dengan pendidikan, Anda dapat mengubah dunia.", author: "Nelson Mandela" },
    { text: "Usaha dan keberanian tidak cukup tanpa adanya arah tujuan dan perencanaan.", author: "John F. Kennedy" },
    { text: "Jangan pernah menyesali sehari pun dalam hidupmu. Hari-hari baik memberimu kebahagiaan dan hari-hari buruk memberimu pengalaman.", author: "Anonim" },
    { text: "Satu-satunya cara untuk melakukan pekerjaan hebat adalah dengan mencintai apa yang Anda lakukan.", author: "Steve Jobs" },
    { text: "Kegagalan adalah batu loncatan menuju kesuksesan yang lebih besar.", author: "Anonim" },
    { text: "Kesuksesan bukanlah kunci dari kebahagiaan. Kebahagiaanlah kunci dari kesuksesan.", author: "Albert Schweitzer" },
    { text: "Hiduplah seolah-olah kamu akan mati besok. Belajarlah seolah-olah kamu akan hidup selamanya.", author: "Mahatma Gandhi" },
    { text: "Hal-hal besar tidak pernah datang dari zona nyaman.", author: "Anonim" },
    { text: "Waktumu terbatas, jadi jangan sia-siakan dengan menjalani hidup orang lain.", author: "Steve Jobs" },
    { text: "Tindakan adalah kunci dasar untuk semua kesuksesan.", author: "Pablo Picasso" },
    { text: "Kesulitan yang sebenarnya adalah mengatasi caramu berpikir tentang diri sendiri.", author: "Anonim" },
    { text: "Keberhasilan itu dibangun dari kegagalan ke kegagalan tanpa kehilangan antusiasme.", author: "Winston Churchill" },
    { text: "Jika kamu bisa memimpikannya, kamu bisa melakukannya.", author: "Walt Disney" },
    { text: "Perjalanan seribu mil dimulai dengan satu langkah kaki.", author: "Lao Tzu" },
    { text: "Jangan biarkan hari kemarin menyita terlalu banyak hari ini.", author: "Will Rogers" }
];

/**
 * .quotes [en/id] - Menampilkan kutipan inspirasi & motivasi acak
 * API: quotable.io (free, keyless) & database lokal
 */
export default {
    name: 'quotes',
    aliases: ['quote', 'katabijak', 'motivasi'],
    description: 'Menampilkan kutipan motivasi & inspirasi kehidupan acak',
    execute: async (sock, sender, args, { from, msg, db }) => {
        const lang = args[0]?.toLowerCase() || 'id';

        await sock.sendMessage(from, { react: { text: '✍️', key: msg.key } });

        let quoteText = '';
        let quoteAuthor = '';

        if (lang === 'en') {
            try {
                // Gunakan quote API alternatif jika quotable.io lambat/down
                const res = await axios.get('https://api.allorigins.win/raw?url=https://zenquotes.io/api/random', {
                    timeout: 8000
                });
                
                if (Array.isArray(res.data) && res.data[0]) {
                    quoteText = res.data[0].q;
                    quoteAuthor = res.data[0].a;
                } else {
                    throw new Error('Format API tidak valid');
                }
            } catch (e) {
                console.warn('[QUOTES API WARNING] Falling back to local ID quote:', e.message);
                const randomQuote = localQuotes[Math.floor(Math.random() * localQuotes.length)];
                quoteText = randomQuote.text;
                quoteAuthor = randomQuote.author;
            }
        } else {
            // Default: Gunakan database lokal Bahasa Indonesia
            const randomQuote = localQuotes[Math.floor(Math.random() * localQuotes.length)];
            quoteText = randomQuote.text;
            quoteAuthor = randomQuote.author;
        }

        const persona = db.getPersona(from);
        const { personaResponse } = await import('../lib/utils.js');
        const footerText = personaResponse("Semoga harimu menyenangkan dan produktif!", persona);

        let result = `╭━━━〔 ✍️ *DAILY QUOTES* 〕━━━⬣\n┃\n`;
        result += `┃ 💬 _"${quoteText}"_\n`;
        result += `┃\n`;
        result += `┃ 👤 *— ${quoteAuthor}*\n`;
        result += `┃\n`;
        result += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;
        result += `_Gunakan *.quotes en* untuk kutipan Bahasa Inggris._\n`;
        result += `_${footerText}_`;

        await sock.sendMessage(from, { text: result }, { quoted: msg });
        await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    }
};
