const pantunData = {
    jenaka: [
        "Buah pisang buah tomat\nDisimpan di dalam lumbung padi\nPantas saja baunya menyengat\nRupanya kamu belum mandi",
        "Disini gunung disana gunung\nDitengah-tengah ada pohon jati\nSaya heran bercampur bingung\nMelihat gajah memakai bakiak",
        "Kucing bermain dengan tali\nKera duduk membaca koran\nBagaimana hati tidak geli\nKepala botak suka sisiran",
        "Limau purut di luar pagar\nRimbun daunnya buahnya lebat\nHabis segelas air seger\nMelihat dompet langsung pingsan"
    ],
    nasihat: [
        "Ada anak bermain gitar\nGitar dipetik musik pun bergema\nJika kamu ingin pintar\nBelajarlah dengan seksama",
        "Pergi ke pasar beli kelapa\nKelapa diparut untuk santan\nJanganlah kamu suka dusta\nAgar tidak dijauhi teman",
        "Kayu cendana di atas batu\nSudah diikat dibawa pulang\nHormatilah ibumu setiap waktu\nAgar hidupmu selalu senang",
        "Bunga mawar bunga melati\nTumbuh subur di dekat kolam\nJagalah selalu kebersihan hati\nAgar hidup damai siang dan malam"
    ],
    cinta: [
        "Satu titik dua koma\nAnak molek dipandang mata\nBila hati sudah menjelma\nHanya kamu yang aku cinta",
        "Naik delman ke Kota Tua\nJangan lupa beli buah mangga\nMeski rambut memutih semua\nCintaku padamu takkan sirna",
        "Minum kopi di sore hari\nSambil makan kue serabi\nSenyum manis mu yang berseri\nSelalu hadir di dalam mimpi",
        "Bunga melati harum baunya\nTumbuh indah di taman bunga\nSungguh senang rasa hatinya\nBila selalu bersama dia"
    ],
    tekateki: [
        "Hari minggu menanam padi\nMenanam padi bersama teman\nPunya gigi tapi tak punya gusi\nCobalah tebak wahai kawan?\n\n*(Jawaban: Sisir)*",
        "Ke pasar membeli benang\nBenang merah untuk menjahit\nMempunyai kaki tapi tidak berjalan\nDipakai orang setiap hari?\n\n*(Jawaban: Celana)*",
        "Ada daun ada buahnya\nTumbuh subur di kebun pak tani\nMempunyai mahkota tapi bukan raja\nMempunyai sisik tapi bukan ikan?\n\n*(Jawaban: Buah Nanas)*",
        "Makan nasi lauknya ikan\nIkan dibeli di pasar pagi\nMakin diisi makin ringan\nBenda apakah ini?\n\n*(Jawaban: Balon)*"
    ]
};

/**
 * .pantun [kategori] - Menampilkan pantun acak khas Indonesia
 * Kategori: jenaka, nasihat, cinta, tekateki
 */
export default {
    name: 'pantun',
    aliases: ['pantunjenaka', 'pantunnasihat'],
    description: 'Menampilkan pantun tradisional Indonesia berdasarkan kategori',
    execute: async (sock, sender, args, { from, msg, db }) => {
        const categories = Object.keys(pantunData);
        let selectedCategory = args[0]?.toLowerCase();

        if (selectedCategory && !categories.includes(selectedCategory)) {
            // Coba alias kategori
            if (selectedCategory === 'lucu') selectedCategory = 'jenaka';
            else if (selectedCategory === 'bijak') selectedCategory = 'nasihat';
            else if (selectedCategory === 'romantis') selectedCategory = 'cinta';
            else if (selectedCategory === 'teka-teki' || selectedCategory === 'tebakan') selectedCategory = 'tekateki';
            else {
                return sock.sendMessage(from, { 
                    text: `⚠️ Kategori tidak valid!\nPilih salah satu kategori berikut:\n` +
                           `◦ *jenaka* (lucu)\n` +
                           `◦ *nasihat* (bijak)\n` +
                           `◦ *cinta* (romantis)\n` +
                           `◦ *tekateki* (tebakan)\n\n` +
                           `Contoh: *.pantun jenaka*`
                });
            }
        }

        // Jika tidak ada kategori yang dipilih, acak salah satu
        if (!selectedCategory) {
            selectedCategory = categories[Math.floor(Math.random() * categories.length)];
        }

        const list = pantunData[selectedCategory];
        const randomPantun = list[Math.floor(Math.random() * list.length)];

        // Format label kategori untuk tampilan
        const categoryLabels = {
            jenaka: '🎭 PANTUN JENAKA',
            nasihat: '💡 PANTUN NASIHAT',
            cinta: '💖 PANTUN CINTA',
            tekateki: '🧩 PANTUN TEKA-TEKI'
        };

        const label = categoryLabels[selectedCategory];

        const persona = db.getPersona(from);
        const { personaResponse } = await import('../lib/utils.js');
        const footerText = personaResponse("Mari lestarikan sastra pantun Indonesia!", persona);

        let result = `╭━━━〔 ${label} 〕━━━⬣\n┃\n`;
        
        // Memformat bait pantun agar rapi (tambahkan garis vertikal pemisah)
        const lines = randomPantun.split('\n');
        lines.forEach(line => {
            result += `┃ ${line}\n`;
        });
        
        result += `┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;
        result += `_Pilih kategori: *.pantun [jenaka/nasihat/cinta/tekateki]*_\n`;
        result += `_${footerText}_`;

        await sock.sendMessage(from, { text: result }, { quoted: msg });
    }
};
