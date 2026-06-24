/**
 * Narrative Engine V3 - Antigravity RPG (EXPANDED CONTENT)
 * Menghasilkan ribuan kombinasi skenario petualangan yang unik.
 */

const huntData = {
    atmospheres: [
        "Langit terlihat kemerahan saat matahari mulai tenggelam.",
        "Angin malam bertiup sangat kencang, menusuk hingga ke tulang.",
        "Suasana hutan begitu sunyi, bahkan suara langkah kakimu sendiri terdengar sangat keras.",
        "Hujan rintik-rintik mulai turun, membasahi dedaunan kering di bawah kakimu.",
        "Kabut tebal menutupi pandangan, membuat setiap bayangan terlihat mencurigakan.",
        "Aroma tanah basah dan bunga liar memenuhi udara di sekitar tempat ini.",
        "Suara burung gagak terdengar bersahutan dari kejauhan, seolah memberi peringatan.",
        "Cahaya bulan purnama menyinari jalur setapak yang biasanya gelap gulita.",
        "Kamu merasakan seolah-olah ada ribuan pasang mata yang mengawasimu dari kegelapan.",
        "Udara di sini terasa sangat berat, seolah dipenuhi oleh energi sihir kuno.",
        "Salju mulai turun dengan lebat, menutupi jejak kakimu dalam sekejap.",
        "Petir menyambar di kejauhan, menerangi siluet pepohonan yang tampak seperti monster.",
        "Bau belerang yang menyengat menandakan adanya aktivitas vulkanik di dekat sini.",
        "Suara gemericik air sungai yang jernih memberikan sedikit ketenangan di tempat asing ini.",
        "Lantai hutan dipenuhi oleh jamur bercahaya yang memberikan penerangan redup.",
        "Angin membawa aroma harum bunga melati, namun terasa sangat mistis.",
        "Kamu mendengar suara tangisan bayi dari balik semak, namun tidak ada siapa-siapa.",
        "Debu beterbangan ditiup angin gurun, membuat matamu perih.",
        "Suhu udara turun drastis, embun beku mulai terbentuk di senjatamu.",
        "Cahaya aurora menari-nari di langit malam, pemandangan yang luar biasa indah.",
        "Pepohonan di sini tampak membungkuk seolah sedang memberi penghormatan.",
        "Suara seruling misterius terdengar dari balik bukit, memanggilmu untuk mendekat.",
        "Tanah yang kamu injak terasa lunak dan bergoyang, seperti sedang berjalan di atas makhluk hidup.",
        "Ribuan kunang-kunang terbang mengelilingimu, menciptakan suasana magis.",
        "Awan hitam pekat menutupi langit, pertanda badai besar akan segera tiba.",
        "Kamu melihat kerangka naga raksasa yang sudah membatu selama ribuan tahun.",
        "Udara di sini sangat kering hingga tenggorokanmu terasa terbakar.",
        "Suasana di sini begitu tenang, terlalu tenang untuk tempat yang berbahaya.",
        "Kamu mencium aroma masakan enak dari kejauhan, namun hanya ada reruntuhan.",
        "Cahaya matahari menembus celah-celah daun, menciptakan pola cahaya yang indah."
    ],
    discoveries: [
        "kamu menemukan sebuah kuil kecil yang sudah tertutup semak belukar.",
        "kamu mendapati sebuah reruntuhan kereta kencana yang tampak habis dijarah.",
        "kamu melihat sebuah pedang legendaris yang tertancap di sebuah batu besar.",
        "kamu menemukan jejak kaki raksasa yang masih sangat baru dan berasap.",
        "kamu melihat sebuah pohon raksasa yang buahnya mengeluarkan cahaya keemasan.",
        "kamu mendapati sebuah perkemahan kosong yang apinya masih menyala.",
        "kamu menemukan sebuah gua kecil yang dindingnya dipenuhi kristal bercahaya.",
        "kamu melihat sebuah jembatan gantung yang sudah hampir putus di atas jurang.",
        "kamu mendapati sebuah peti harta karun yang rantainya sudah terputus.",
        "kamu melihat sebuah patung dewi yang meneteskan air mata darah.",
        "kamu menemukan sebuah altar kuno yang dipenuhi oleh persembahan buah segar.",
        "kamu melihat sebuah prasasti tua yang tulisannya tidak bisa kamu mengerti.",
        "kamu mendapati sebuah sumur tua yang airnya berwarna perak berkilauan.",
        "kamu menemukan sebuah topi penyihir yang masih mengeluarkan asap biru.",
        "kamu melihat sebuah taman bunga yang tumbuh subur di tengah padang pasir.",
        "kamu mendapati sebuah kapal bajak laut yang terdampar di atas gunung.",
        "kamu menemukan sebuah kerangka ksatria yang masih memegang perisai emas.",
        "kamu melihat sebuah gerbang raksasa yang terbuat dari tulang belulang.",
        "kamu mendapati sebuah bola kristal yang menampilkan masa depanmu.",
        "kamu menemukan sebuah buku sihir yang halamannya terus bergerak sendiri.",
        "kamu melihat sebuah mata air yang konon bisa menyembuhkan segala luka.",
        "kamu mendapati sebuah boneka kayu yang tampak sangat mirip denganmu.",
        "kamu menemukan sebuah pintu rahasia di balik air terjun yang deras.",
        "kamu melihat sebuah lampu minyak yang tidak pernah padam apinya.",
        "kamu mendapati sebuah peta harta karun yang digambar di atas kulit kayu.",
        "kamu menemukan sebuah sarang burung raksasa yang berisi telur seukuran kepalamu.",
        "kamu melihat sebuah jembatan pelangi yang tampak padat untuk diinjak.",
        "kamu mendapati sebuah kotak musik yang nadanya membuatmu merasa sedih.",
        "kamu menemukan sebuah lukisan tua yang matanya tampak mengikutimu.",
        "kamu melihat sebuah pohon yang daunnya terbuat dari kepingan perak."
    ],
    complications: [
        "Tiba-tiba, tanah di bawahmu bergetar dan muncullah",
        "Namun, saat kamu mendekat, aroma busuk menyengat dan muncullah",
        "Sayangnya, harta itu hanyalah umpan yang dipasang oleh",
        "Sebelum kamu sempat bertindak, serangan mendadak datang dari",
        "Tanpa disadari, kamu telah memasuki wilayah kekuasaan",
        "Dari balik pepohonan, melompatlah sosok mengerikan yaitu",
        "Ruang di sekitarmu terdistorsi dan memanggil paksa",
        "Suara geraman berat menghentikan langkahmu, ternyata itu adalah",
        "Seekor makhluk melesat dari langit-langit gua, dia adalah",
        "Bayangan di dinding tiba-tiba mewujud menjadi sosok",
        "Lantai yang kamu injak jeblos dan menjatuhkanmu tepat di depan",
        "Sebuah jaring raksasa menarik kakimu ke atas, di sana sudah menunggu",
        "Kabut tebal tiba-tiba menghilang dan menampakkan sosok",
        "Kamu mendengar suara tawa melengking, lalu munculah sosok",
        "Tanah di depanku meledak dan mengeluarkan monster",
        "Kamu merasa lehermu dingin, saat menoleh ada sosok",
        "Sebuah anak panah beracun hampir mengenaimu, dilepaskan oleh",
        "Suara langkah kaki berat mendekat dengan sangat cepat, itu adalah",
        "Kamu terkepung oleh lingkaran api, di tengahnya berdirilah",
        "Darah segar menetes dari atas kepalamu, ternyata ada sosok",
        "Sebuah ilusi indah menghilang dan menyingkap wajah asli dari",
        "Rantai di sekitarmu berdenting keras, menandakan bangunnya",
        "Kamu merasa tenagamu terserap oleh kehadiran sosok",
        "Angin puyuh kecil membawa debu dan membentuk sosok",
        "Sebuah tangan raksasa keluar dari dalam tanah dan membawa",
        "Mata di kegelapan mulai terbuka satu per satu, milik dari",
        "Kamu merasa terjebak dalam jaring laba-laba, lalu muncullah",
        "Suara nyanyian merdu berubah menjadi teriakan maut dari",
        "Petir menyambar pohon di sampingmu, dan di balik api muncullah",
        "Sebuah gerbang dimensi terbuka kecil dan memuntahkan"
    ]
};

const dungeonData = {
    intros: [
        "Lantai dungeon ini dipenuhi oleh air setinggi mata kaki yang berwarna hitam pekat. Setiap langkahmu menimbulkan riak yang bergema ke seluruh ruangan.",
        "Dinding batu di sini terus menerus mengeluarkan cairan kental yang berbau seperti karat. Kamu merasa mual namun harus tetap waspada.",
        "Udara di sini sangat tipis dan panas. Kamu bisa melihat uap keluar dari sela-sela bebatuan di bawah kakimu.",
        "Ruangan raksasa ini dipenuhi oleh ribuan lilin yang menyala secara otomatis saat kamu melangkah masuk ke dalamnya.",
        "Kamu harus merangkak melalui lorong sempit yang dipenuhi oleh jaring laba-laba tebal sebelum sampai ke ruangan ini.",
        "Lantai dungeon ini terbuat dari kaca transparan yang memperlihatkan lautan lava di bawahmu.",
        "Dinding-dinding di sini dipenuhi oleh ribuan mata yang terus berkedip mengikuti setiap gerakanmu.",
        "Udara di sini berbau harum seperti bunga mawar, namun membuat kepalamu terasa sangat pening.",
        "Kamu memasuki ruangan yang gravitasinya tidak stabil, membuat langkahmu terasa sangat ringan.",
        "Seluruh ruangan ini dipenuhi oleh tumpukan tulang belulang manusia yang sudah mengering.",
        "Dinding dungeon ini tampak bernapas, berdenyut pelan seiring dengan detak jantungmu.",
        "Kamu berada di ruangan yang dipenuhi oleh ribuan cermin, memantulkan bayanganmu dari segala sisi.",
        "Lantai dungeon ini tertutup oleh lapisan es yang sangat licin, membuatmu sulit menjaga keseimbangan.",
        "Ruangan ini dipenuhi oleh suara jam berdetak yang sangat keras, seolah menghitung sisa waktumu.",
        "Bau darah segar memenuhi ruangan ini, seolah baru saja terjadi pertempuran besar.",
        "Dinding-dinding di sini terbuat dari kristal ungu yang mengeluarkan dengungan rendah.",
        "Kamu harus berjalan di atas jembatan sempit tanpa pegangan di atas jurang yang tak berdasar.",
        "Ruangan ini dipenuhi oleh kabut hijau yang tampak sangat beracun jika terhirup.",
        "Setiap langkahmu di atas lantai batu ini mengeluarkan suara dentuman yang sangat berat.",
        "Kamu melihat ribuan patung ksatria yang tampak sangat nyata, seolah hanya membatu sementara."
    ],
    trials: [
        "Tiba-tiba, pintu di belakangmu tertutup rapat dan ruangan mulai dipenuhi oleh gas beracun. Kamu harus bertarung dengan cepat!",
        "Kamu terpaksa melompati ubin yang dipenuhi oleh duri tajam yang muncul secara acak dari bawah lantai.",
        "Suara bisikan-bisikan gaib mulai memenuhi kepalamu, mencoba menghancurkan mentalmu agar kamu menyerah.",
        "Kamu menemukan sebuah teka-teki tertulis di dinding yang harus dijawab, namun monster penjaga tidak memberimu waktu untuk berpikir.",
        "Ruangan ini adalah sebuah labirin ilusi. Kamu merasa sudah berjalan berjam-jam padahal hanya beberapa meter saja.",
        "Hujan anak panah berapi turun dari langit-langit ruangan, memaksamu untuk terus bergerak menghindari maut.",
        "Lantai di bawahmu tiba-tiba mulai miring ke arah jurang yang penuh dengan buaya raksasa.",
        "Kamu harus bertarung dalam kegelapan total, hanya mengandalkan indra pendengaranmu untuk mendeteksi lawan.",
        "Dinding di sisi kiri dan kanan mulai bergerak mendekat, mencoba menjepitmu hingga hancur.",
        "Sebuah medan magnet kuat menarik senjatamu, membuat setiap ayunan terasa sangat berat.",
        "Ribuan serangga kecil mulai merayap di tubuhmu, mengganggu fokusmu dalam bertarung.",
        "Kamu harus menyeberangi kolam asam dengan hanya mengandalkan batu-batu yang mengapung.",
        "Suara tawa anak kecil bergema di ruangan ini, memanggil-manggil namamu dengan nada mengejek.",
        "Seluruh senjata di inventory-mu terasa menjadi sangat panas, hampir tidak mungkin untuk digenggam.",
        "Kamu merasa tubuhmu mulai membeku secara perlahan dari kaki hingga ke pinggang.",
        "Ruangan ini mulai berputar dengan sangat cepat, membuatmu merasa mual dan kehilangan arah.",
        "Sebuah laser merah mulai mengincar titik-titik vital di tubuhmu secara bergantian.",
        "Kamu harus melawan bayanganmu sendiri yang memiliki kekuatan dan gerakan yang persis sama.",
        "Tiba-tiba gravitasi berubah menjadi dua kali lipat, membuatmu sulit bahkan untuk berdiri tegak.",
        "Ruangan ini mulai dipenuhi oleh air dengan sangat cepat, kamu harus menyelesaikan pertarungan sebelum tenggelam."
    ],
    climaxes: [
        "Di tengah ruangan, sebuah peti raksasa perlahan terbuka dan mengeluarkan aura hitam yang pekat, menyingkap sang penguasa.",
        "Lantai di tengah ruangan runtuh, menampakkan sebuah arena bawah tanah di mana sang bos sudah menunggu dengan senjata raksasanya.",
        "Terdengar suara tawa menggelegar dari langit-langit yang gelap, lalu sebuah sosok sayap hitam besar turun perlahan.",
        "Sebuah peti mati kuno meledak berkeping-keping dan melepaskan segel yang selama ini mengurung sang raja iblis.",
        "Seluruh obor di ruangan ini padam seketika, menyisakan dua pasang mata merah menyala yang menatapmu dengan haus darah.",
        "Sebuah patung raksasa di ujung ruangan tiba-tiba retak dan mengeluarkan sosok yang sudah tertidur selama ribuan tahun.",
        "Darah yang tercecer di lantai mulai berkumpul dan membentuk sosok monster cair yang sangat besar.",
        "Langit-langit ruangan terbuka dan menjatuhkan sesosok naga emas yang tampak sangat murka.",
        "Sebuah singgasana es tiba-tiba hancur dan menampakkan sang ratu kegelapan yang siap bertarung.",
        "Suara dentuman jantung raksasa terdengar dari balik dinding, lalu muncullah sosok penghuni terdalam dungeon ini.",
        "Ribuan kelelawar berkumpul dan membentuk sosok pria pucat dengan jubah merah yang panjang.",
        "Sebuah gerbang dimensi terbuka lebar dan memuntahkan sesosok makhluk dari neraka terdalam.",
        "Seluruh senjata yang ada di ruangan ini mulai terbang dan mengelilingi sosok ksatria hantu yang muncul tiba-tiba.",
        "Sebuah ledakan energi suci menghancurkan altar di depanmu dan memunculkan malaikat jatuh yang penuh dendam.",
        "Lantai dungeon berubah menjadi pasir isap, dan dari dalamnya muncul seekor cacing raksasa bermata satu.",
        "Kabut ungu berkumpul di tengah ruangan dan membentuk sosok penyihir legendaris yang sudah lama dianggap mati.",
        "Sebuah armor emas yang kosong tiba-tiba bergerak sendiri dan mengeluarkan aura keberanian yang menindas.",
        "Terdengar suara raungan yang memecahkan kaca, lalu seekor serigala berukuran rumah melompat ke arahmu.",
        "Sebuah kristal besar di tengah ruangan pecah dan melepaskan entitas cahaya yang haus akan jiwa ksatria.",
        "Lantai dungeon berubah menjadi lautan api, dan dari dalamnya bangkit sosok iblis api dengan pedang menyala."
    ]
};

// Skenario Spesifik (Langka/Eksklusif)
const rareScenarios = [
    "Kamu menemukan seorang kakek tua yang sedang memancing di atas awan. Saat kamu menyapa, kakek itu berubah menjadi monster yang sangat kuat!",
    "Saat kamu sedang beristirahat, bayanganmu sendiri tiba-tiba memisahkan diri dan mencoba mencekikmu dari belakang.",
    "Kamu menemukan sebuah cermin besar di tengah hutan. Saat kamu melihat ke dalamnya, pantulan dirimu berubah menjadi monster mengerikan.",
    "Sebuah bintang jatuh tepat di depan matamu. Saat asapnya menghilang, sesosok makhluk dari luar angkasa menantangmu bertarung.",
    "Kamu menemukan sebuah pintu toilet di tengah hutan. Saat kamu membukanya, ternyata itu adalah gerbang menuju sarang monster!",
    "Seorang gadis kecil menangis meminta tolong, namun saat kamu mendekat, wajahnya berubah menjadi tengkorak yang tertawa.",
    "Kamu menemukan sebuah koin emas yang terus menggelinding. Saat kamu menangkapnya, koin itu berubah menjadi laba-laba raksasa emas.",
    "Suara musik dangdut terdengar dari balik bukit, ternyata ada rombongan monster yang sedang berpesta pora!",
    "Kamu menemukan sebuah smartphone di atas batu, saat kamu menyalakannya, layar itu menyedotmu ke dalam dunia digital penuh monster.",
    "Sebuah peti mati terbang melewati kepalamu, lalu berhenti tepat di depanmu dan mengeluarkan sosok vampir yang sedang sarapan."
];

export const generateHuntNarrative = (regionName, pushName, monsterName) => {
    // 5% chance of rare scenario
    if (Math.random() < 0.05) {
        return `_${rareScenarios[Math.floor(Math.random() * rareScenarios.length)]}_`;
    }

    const atm = huntData.atmospheres[Math.floor(Math.random() * huntData.atmospheres.length)];
    const dis = huntData.discoveries[Math.floor(Math.random() * huntData.discoveries.length)];
    const com = huntData.complications[Math.floor(Math.random() * huntData.complications.length)];
    
    return `_${atm}_\n\n_${pushName}, ${dis} ${com} *${monsterName}*!_`;
};

export const generateDungeonNarrative = (dungeonName, pushName, bossName) => {
    const intro = dungeonData.intros[Math.floor(Math.random() * dungeonData.intros.length)];
    const trial = dungeonData.trials[Math.floor(Math.random() * dungeonData.trials.length)];
    const climax = dungeonData.climaxes[Math.floor(Math.random() * dungeonData.climaxes.length)];
    
    return `🏰 *${dungeonName}* 🏰\n\n_${intro}_\n\n_${trial}_\n\n_${climax}_\n\n*${pushName}* harus segera mengalahkan *${bossName}* atau tidak akan pernah bisa keluar!`;
};
