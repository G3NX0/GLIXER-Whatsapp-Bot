/**
 * .kalkulator [ekspresi matematika] - Hitung persamaan matematika secara aman
 */
export default {
    name: 'kalkulator',
    aliases: ['kalk', 'hitung', 'calc'],
    description: 'Menghitung persamaan matematika dasar dan fungsi trigonometri secara instan',
    execute: async (sock, sender, args, { from, msg }) => {
        const expression = args.join(' ').trim().toLowerCase();
        if (!expression) return sock.sendMessage(from, { text: '⚠️ Masukkan ekspresi matematika yang ingin dihitung!\nContoh: *.kalkulator 2 * (3 + 5) / 4 ^ 2* atau *.kalkulator sin(pi / 6)*' });

        await sock.sendMessage(from, { react: { text: '🧮', key: msg.key } });

        // 1. Validasi karakter yang diizinkan (angka, operator, tanda kurung, koma, spasi, huruf kecil)
        const safeCharRegex = /^[0-9+\-*/().\s*%^,a-z]+$/;
        if (!safeCharRegex.test(expression)) {
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            return sock.sendMessage(from, { text: '❌ Ekspresi mengandung karakter yang tidak diizinkan!' });
        }

        // 2. Validasi kata/fungsi agar tidak ada JavaScript injection (seperti console, process, eval, dll.)
        const words = expression.match(/[a-z]+/g) || [];
        const allowedWords = ['sin', 'cos', 'tan', 'sqrt', 'log', 'pi', 'e', 'pow', 'abs'];
        for (let word of words) {
            if (!allowedWords.includes(word)) {
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                return sock.sendMessage(from, { text: `❌ Fungsi *"${word}"* tidak didukung. Hanya mendukung: ${allowedWords.join(', ')}.` });
            }
        }

        try {
            // 3. Konversi format ekspresi ke sintaksis JavaScript Math
            let evalExpr = expression
                .replace(/\bsin\b/g, 'Math.sin')
                .replace(/\bcos\b/g, 'Math.cos')
                .replace(/\btan\b/g, 'Math.tan')
                .replace(/\bsqrt\b/g, 'Math.sqrt')
                .replace(/\blog\b/g, 'Math.log')
                .replace(/\bpi\b/g, 'Math.PI')
                .replace(/\be\b/g, 'Math.E')
                .replace(/\bpow\b/g, 'Math.pow')
                .replace(/\babs\b/g, 'Math.abs')
                .replace(/\^/g, '**'); // Konversi ^ menjadi operator perpangkatan **

            // 4. Hitung ekspresi secara terisolasi menggunakan Function constructor (aman setelah sanitasi ketat)
            const result = new Function(`return (${evalExpr})`)();

            if (result === undefined || isNaN(result) || !isFinite(result)) {
                throw new Error('Hasil tidak terdefinisi/tidak valid');
            }

            let resultText = `╭━━━〔 🧮 *KALKULATOR* 〕━━━⬣\n┃\n`;
            resultText += `┃ 📥 *Soal  :* ${args.join(' ')}\n`;
            resultText += `┃ 📤 *Hasil :* *${result}*\n`;
            resultText += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            resultText += `_Powered by Glixer Bot_`;

            await sock.sendMessage(from, { text: resultText }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[CALC ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal menghitung ekspresi. Pastikan susunan matematika benar.` });
        }
    }
};
