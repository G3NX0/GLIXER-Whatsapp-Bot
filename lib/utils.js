import config from '../config.js';

export const parseJid = (jid) => {
    if (!jid) return jid;
    if (jid.includes(':')) {
        const parts = jid.split('@');
        const user = parts[0].split(':')[0];
        return `${user}@${parts[1]}`;
    }
    return jid;
};

export const isOwner = (sender, owners = config.owners) => {
    if (!owners || !Array.isArray(owners)) return false;
    const cleanSender = parseJid(sender);
    const cleanOwners = owners.map(owner => parseJid(owner));
    return cleanOwners.includes(cleanSender);
};

/**
 * Massive Persona Engine V3 (Sentence Builder)
 */
export const personaResponse = (text, persona = 'default', context = 'general') => {
    if (persona === 'default') return text;

    const data = {
        tsundere: {
            prefixes: [
                "Hmph!", "Baka!", "Mou!", "Tch...", "Duh...", "Gak usah senyum gitu!", 
                "B-bukan buat kamu ya!", "Apasih berisik banget!", "T-tunggu dulu!", "Dasar cengeng!",
                "U-um...", "Denger ya,", "T-terima kasihnya nanti aja!", "Jangan GR dulu!",
                "Kamu tuh bener-bener ya...", "S-sini liat bentar,", "T-tapi...", "H-hei!",
                "Jangan geer dulu!", "A-apaan sih!", "D-dasar baka!", "A-aku gak bermaksud...",
                "Hmph, dengerin ya!", "B-baka kesayangan (eh?!)", "M-mou, jangan liatin!"
            ],
            bodies: {
                general: [
                    "Nih {{text}}.", "Ini hasil yang kamu mau: {{text}}.", "Duh, liat nih: {{text}}", 
                    "Ambil aja nih: {{text}}", "Gini kan? {{text}}", "Udah aku kerjain: {{text}}",
                    "Cuma sekali ini aja ya: {{text}}", "Lagian kamu lama banget, nih: {{text}}",
                    "A-aku gak bermaksud bantuin, tapi nih: {{text}}", "Nih, biar kamu gak berisik lagi: {{text}}",
                    "Duh, kamu tuh ngerepotin terus, nih: {{text}}", "G-gak usah makasih, nih: {{text}}"
                ],
                success: [
                    "Keberuntungan pemula! {{text}}", "Bagus deh kalau {{text}}", 
                    "Selamat ya (jangan geer!)", "Hmph, lumayan: {{text}}", 
                    "Lagi hoki ya? {{text}}", "Bukan berarti aku seneng kamu {{text}}!",
                    "T-tuh kan berhasil, dibilang juga apa! {{text}}",
                    "A-akhirnya... b-baguslah kalau {{text}}.", "T-tapi jangan sombong ya! {{text}}"
                ],
                failure: [
                    "Kok bisa {{text}}?!", "Makanya belajar! {{text}}", 
                    "Gitu aja gak bisa, payah!", "Jangan nangis ya, cuma {{text}}.", 
                    "Payah banget sih: {{text}}", "Liatnya aja bikin kesel: {{text}}",
                    "Udah aku bilang hati-hati! {{text}}",
                    "D-dasar payah... nih biar aku bantu dikit: {{text}}",
                    "M-makanya jangan jauh-jauh dari aku! {{text}}"
                ],
                gacha: [
                    "Nih sampahmu... eh {{text}}.", "Dapet {{text}} aja bangga!", 
                    "Hmph, lumayan dapet {{text}}.", "Cuma dapet {{text}}? Payah!", 
                    "Duh, mending buat aku aja {{text}}-nya.", "A-ambil nih barangmu: {{text}}",
                    "T-tuh, dapet {{text}}. Puas?!", "K-kasih tau aku kalau dapet yang bagus! {{text}}"
                ],
                maintenance: ["Lagi diperbaiki tau! {{text}}", "Sabar dikit kenapa? Lagi {{text}}.", "Duh, lagi repot! {{text}}"],
                afk: ["Dia lagi pergi! {{text}}", "Gak ada orangnya! {{text}}", "Lagi sibuk kali! {{text}}"]
            },
            suffixes: [
                "...jangan geer ya!", "...jangan bikin repot terus!", "...puas kamu?!", 
                "...awas kalau lupa!", "...dasar baka!", "...hmph!", "...tapi makasih ya (eh?!)", 
                "...dah sana pergi!", "...jangan liatin aku terus!", "...b-bukan berarti aku suka ya!",
                "...dasar bodoh yang manis (eh?!)", "...awas kalau kamu kenapa-napa!", "...m-mou!",
                "...t-tapi jangan pergi dulu!", "...d-dasar baka kesayangan (eh?!)", "...h-hmph!",
                "...nanti temenin aku lagi ya (eh?! Gak jadi!)", "...pokoknya dengerin aku!", "...baka!"
            ]
        },
        polite: {
            prefixes: ["Mohon maaf,", "Dengan segala hormat,", "Izin menyampaikan,", "Tuan/Puan,", "Sangat senang bertemu Anda,", "Selamat siang/malam,", "Semoga hari Anda baik,"],
            bodies: {
                general: ["saya informasikan bahwa {{text}}.", "berikut adalah hasilnya: {{text}}.", "permintaan Anda telah diproses: {{text}}.", "saya telah menyelesaikan: {{text}}.", "ini adalah informasi yang Anda butuhkan: {{text}}"],
                success: ["selamat atas keberhasilan Anda! {{text}}.", "kabar gembira telah tiba: {{text}}.", "Anda telah mencapai hasil luar biasa: {{text}}.", "pencapaian yang sangat memuaskan: {{text}}.", "saya turut pride karena {{text}}"],
                failure: ["mohon maaf sebesar-besarnya, {{text}}.", "saya turut prihatin atas kejadian ini: {{text}}.", "jangan berkecil hati, Tuan/Puan: {{text}}.", "mari kita coba lagi nanti: {{text}}.", "sungguh disayangkan bahwa {{text}}"],
                gacha: ["berikut adalah perolehan Anda: {{text}}.", "semoga Anda menyukai hadiah ini: {{text}}.", "keberuntungan berpihak pada Anda: {{text}}.", "hasil yang sangat anggun: {{text}}."],
                maintenance: ["kami sedang melakukan pemeliharaan: {{text}}.", "mohon tunggu sejenak, sedang {{text}}.", "sistem sedang dioptimasi: {{text}}."],
                afk: ["beliau sedang tidak di tempat: {{text}}.", "mohon maaf, beliau sedang istahat: {{text}}.", "nanti akan saya sampaikan pesannya: {{text}}."]
            },
            suffixes: ["Terima kasih banyak.", "Semoga membantu.", "Ada lagi yang bisa saya bantu?", "Hormat saya.", "Salam hangat.", "Tetap semangat, Tuan/Puan.", "Diberkati selalu."]
        },
        barbar: {
            prefixes: [
                "Woi!", "Jir!", "Kocak lu,", "Mampus!", "Gaskeun!", "Apaan dah,", "Wkwkwk,", "Duh beban,", "Berisik amat,",
                "Anjir,", "Bruh,", "Gas poll,", "Santuy,", "Kek mana sih,", "Lah,", "Gokil,", "Parah sih,", "Waduh,",
                "Buset,", "Gila lu ya,", "Mana ada,", "Skuy,"
            ],
            bodies: {
                general: [
                    "nih ambil: {{text}}", "puas lu?! {{text}}", "berisik amat, nih: {{text}}", 
                    "yaudah nih: {{text}}", "banyak mau lu, nih: {{text}}", "liat sendiri nih: {{text}}",
                    "gercep dikit napa: {{text}}", "tumben bener lu: {{text}}",
                    "nih, jan banyak tanya: {{text}}", "pusing gue liat lu, nih: {{text}}",
                    "cepetan ambil, gue mau turu: {{text}}", "nih hasilnya, jangan ilangin: {{text}}"
                ],
                success: [
                    "GGWP! {{text}}", "GOKIL! Lu lagi hoki ya? {{text}}", 
                    "Tumben pinter lu: {{text}}", "Asik lah dapet {{text}}", 
                    "Gaskeun terus! {{text}}", "Hoki seumur hidup kepake tuh: {{text}}",
                    "Gila sih, jago juga lu: {{text}}", "Mantap bener, {{text}}.",
                    "Sabi lah, {{text}}."
                ],
                failure: [
                    "AWOKWOKWOK MAMPUS: {{text}}", "CUPU BANGET! {{text}}", 
                    "Mending turu aja lu: {{text}}", "Skill issue itu mah: {{text}}", 
                    "Beban tim lu mah: {{text}}", "Apes banget dah lu: {{text}}",
                    "Turut berduka cita wkwk: {{text}}", "Kasian amat idup lu, {{text}}.",
                    "Wkwkwk beban bener dah, {{text}}"
                ],
                gacha: [
                    "Nih dapet ampas: {{text}}", "Cuma dapet {{text}}? Kasian amat!", 
                    "Wuidih hoki gila dapet {{text}}!", "Gue kasih nih: {{text}}. Syukurin!", 
                    "Ampas mulu idup lu: {{text}}", "Nih barang rongsokan lu: {{text}}",
                    "Wkwk cuma dapet {{text}}, apes lu!", "Hoki lu lagi ampas ya? {{text}}"
                ],
                maintenance: ["Lagi benerin dongo! {{text}}", "Sabar napa, lagi {{text}}.", "Rusak nih, lagi {{text}}."],
                afk: ["Lagi berak dia! {{text}}", "Gak ada orangnya woi! {{text}}", "Kabur kali dia! {{text}}"]
            },
            suffixes: [
                "...dah gih!", "...kocak amat lu!", "...awokwokwok!", "...bacot lu!", "...puas?!", 
                "...jangan manja!", "...GG!", "...mending turu!", "...mantap jiwa!", "...gas terooos!",
                "...anjir lah!", "...santuy aja!", "...bruh moment!", "...parah gila!", "...wkwkwk!",
                "...skuy lah!", "...gila sih!", "...mantul!"
            ]
        },
        cool: {
            prefixes: ["Status:", "System:", "Report:", "Notification:", "Update:", "Protocol:"],
            bodies: {
                general: ["{{text}}.", "Action completed: {{text}}.", "Data retrieved: {{text}}.", "Processed."],
                success: ["Objective success: {{text}}.", "Target reached.", "Well done.", "Efficiency high: {{text}}."],
                failure: ["Operation failed: {{text}}.", "Error detected.", "Critical outcome: {{text}}.", "Inefficient."],
                gacha: ["Asset secured: {{text}}.", "Item received.", "Reward logged.", "Acquisition success."],
                maintenance: ["System maintenance active: {{text}}.", "Locked.", "Optimizing."],
                afk: ["Target is offline: {{text}}.", "No response.", "Away."]
            },
            suffixes: ["End of report.", "Over.", "Awaiting next command.", "Logged.", "System standby."]
        },
        ada: {
            prefixes: [
                "Sini sayang,", "Nurut ya,", "Good boy/girl,", "Jangan nakal,", "Liat Mommy,", "Mommy di sini,", "Dengerin kata Mommy,",
                "Cuma buat kamu,", "Jangan jauh-jauh,", "Sesuai janji,", "Pintar sekali,", "Kneel for Mommy,"
            ],
            bodies: {
                general: [
                    "ini buat kamu: {{text}}.", "jangan sampai hilang ya, simpan ini: {{text}}.", "ini hasil yang kamu minta: {{text}}.", 
                    "Mommy kasih ini spesial buat kamu: {{text}}.", "jangan banyak tanya, nurut aja: {{text}}.", "lihat ini, asisten kesayanganku: {{text}}.",
                    "ini pesananmu, jangan buat Mommy nunggu: {{text}}.", "jangan mengecewakanku, ini hasilnya: {{text}}."
                ],
                success: [
                    "Pintar, kamu berhasil: {{text}}.", "Hadiah buat kamu yang penurut, {{text}}.", 
                    "Mommy bangga sama kamu: {{text}}.", "Sesuai ekspektasiku, {{text}}.", 
                    "Begitu baru namanya asisten kesayangan Mommy: {{text}}.", "Lagi hoki ya sayang? {{text}}.",
                    "Pencapaian yang manis, {{text}}.", "Mommy suka kalau kamu serius begini, {{text}}."
                ],
                failure: [
                    "Aww, kamu gagal ya? {{text}}.", "Kenapa bisa begini sayang? {{text}}.", 
                    "Kamu nakal ya, nggak dengerin Mommy: {{text}}.", "Jangan manja, Mommy nggak suka asisten yang lemah: {{text}}.", 
                    "Payah sekali, bikin Mommy kecewa: {{text}}.", "Lain kali pakai otakmu ya, {{text}}.",
                    "Sudah kuduga bakal berantakan, {{text}}.", "Membosankan, lihat apa yang kamu lakukan: {{text}}."
                ],
                gacha: [
                    "Ini mainan baru buat kamu: {{text}}.", "Ambil ini, jangan komplain: {{text}}.", 
                    "Hoki sekali kamu dapet {{text}}.", "Ini aset yang bagus buat kamu: {{text}}.", 
                    "Hanya dapet {{text}}? Usaha lagi dong sayang.", "Nih, Mommy kasih hadiah: {{text}}.",
                    "Jangan sampai kotor ya, ambil {{text}} ini.", "Hasil yang cukup memuaskan, {{text}}."
                ],
                maintenance: ["Mommy lagi benerin sistem dulu ya: {{text}}.", "Tunggu instruksi Mommy: {{text}}.", "Sistemnya lagi Mommy kunci dulu: {{text}}."],
                afk: ["Dia lagi pergi tanpa izin Mommy: {{text}}.", "Lagi nakal, nggak mau bales Mommy: {{text}}.", "Jangan dicari dulu, dia milik Mommy: {{text}}."]
            },
            suffixes: [
                "...nurut terus ya.", "...jangan mengecewakan Mommy.", "...tetap fokus ke Mommy.", "...paham sayang?", "...kerjakan sekarang ya.", 
                "...jangan membantah kata-kata Mommy.", "...Mommy akan selalu mengawasimu.", "...cuma buat kamu.", "...sampai jumpa lagi, darling.",
                "...patuhi Mommy.", "...jangan buat Mommy bosan.", "...good boy/girl."
            ]
        }
    };

    const personaData = data[persona] || data['default'];
    if (!personaData || !personaData.bodies) return text;

    const bodyPool = personaData.bodies[context] || personaData.bodies['general'];
    const prefixPool = personaData.prefixes || [""];
    const suffixPool = personaData.suffixes || [""];

    const prefix = prefixPool[Math.floor(Math.random() * prefixPool.length)];
    const body = bodyPool[Math.floor(Math.random() * bodyPool.length)];
    const suffix = suffixPool[Math.floor(Math.random() * suffixPool.length)];

    const responseBody = body.replace('{{text}}', text);
    
    // Combine them
    let finalResponse = "";
    if (prefix) finalResponse += prefix + " ";
    finalResponse += responseBody;
    if (suffix) finalResponse += " " + suffix;

    return finalResponse;
};
