/**
 * .quiz - Game Quiz trivia multi-kategori
 */
const QUIZ_LIST = [
    { soal: 'Negara manakah yang memiliki wilayah terluas di dunia?', jawaban: 'rusia' },
    { soal: 'Hewan mamalia terbesar di dunia adalah...', jawaban: 'paus biru' },
    { soal: 'Siapakah presiden pertama Indonesia?', jawaban: 'soekarno' },
    { soal: 'Kanal buatan terkenal di Mesir yang menghubungkan Laut Tengah dengan Laut Merah adalah...', jawaban: 'terusan suez' },
    { soal: 'Zat hijau daun pada tumbuhan disebut...', jawaban: 'klorofil' },
    { soal: 'Candi Borobudur terletak di provinsi...', jawaban: 'jawa tengah' },
    { soal: 'Mata uang negara Jepang adalah...', jawaban: 'yen' },
    { soal: 'Planet terdekat dari matahari adalah...', jawaban: 'merkurius' },
    { soal: 'Berapakah jumlah provinsi di Indonesia saat ini (setelah pemekaran Papua 2022)?', jawaban: '38' },
    { soal: 'Unsur kimia dengan lambang O adalah...', jawaban: 'oksigen' },
    { soal: 'Benua terbesar di dunia adalah...', jawaban: 'asia' },
    { soal: 'Alat pengukur suhu adalah...', jawaban: 'termometer' },
    { soal: 'Ilmu yang mempelajari tentang peta adalah...', jawaban: 'kartografi' },
    { soal: 'Gunung tertinggi di dunia adalah...', jawaban: 'everest' },
    { soal: 'Samudra terluas di dunia adalah...', jawaban: 'pasifik' },
    { soal: 'Ibukota negara Australia adalah...', jawaban: 'canberra' },
    { soal: 'Logam termurah dan paling banyak digunakan manusia adalah...', jawaban: 'besi' },
    { soal: 'Gas yang paling banyak di atmosfer bumi adalah...', jawaban: 'nitrogen' },
    { soal: 'Batu terkeras di dunia adalah...', jawaban: 'berlian' },
    { soal: 'Sungai terpanjang di dunia adalah...', jawaban: 'nil' },
    { soal: 'Kota paling padat penduduknya di dunia adalah...', jawaban: 'tokyo' },
    { soal: 'Tari Kecak berasal dari daerah...', jawaban: 'bali' },
    { soal: 'Penemu lampu pijar adalah...', jawaban: 'thomas alva edison' },
    { soal: 'Negara penghasil kopi terbesar di dunia adalah...', jawaban: 'brazil' },
    { soal: 'Cairan penghancur makanan di dalam lambung mengandung asam...', jawaban: 'klorida' }
];

export default {
    name: 'quiz',
    aliases: ['kuis', 'trivia'],
    description: 'Bermain kuis trivia umum (Hadiah: Rp 1.500)',
    execute: async (sock, sender, args, { from, msg, activeGames }) => {
        if (activeGames.has(from)) {
            return sock.sendMessage(from, { text: '❌ Masih ada kuis yang sedang aktif di grup ini!' }, { quoted: msg });
        }

        const quiz = QUIZ_LIST[Math.floor(Math.random() * QUIZ_LIST.length)];
        const timeoutMs = 45000; // 45 detik

        const timeout = setTimeout(() => {
            if (activeGames.has(from)) {
                sock.sendMessage(from, { text: `⏳ *WAKTU HABIS!*\n\nJawaban yang benar adalah: *${quiz.jawaban.toUpperCase()}*` });
                activeGames.delete(from);
            }
        }, timeoutMs);

        activeGames.set(from, {
            jawaban: quiz.jawaban,
            timeout: timeout,
            type: 'quiz'
        });

        const caption = `🧠 *QUIZ TRIVIA* 🧠\n\n` +
            `❓ *Pertanyaan:* \n"${quiz.soal}"\n\n` +
            `⏱️ *Waktu:* ${timeoutMs / 1000} detik\n` +
            `🎁 *Hadiah:* Rp 1.500 + 100 XP\n\n` +
            `_Ketik jawaban Anda langsung di chat ini!_`;

        await sock.sendMessage(from, { text: caption }, { quoted: msg });
    }
};
